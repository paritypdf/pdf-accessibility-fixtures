import {
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFString,
  StandardFonts,
} from '@cantoo/pdf-lib';

const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=';

function tinyPngBytes() {
  const bin = atob(TINY_PNG_BASE64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function attachValidFontResources(pdfDoc, font) {
  const ctx = pdfDoc.context;
  const fontDict = font.ref ? ctx.lookup(font.ref) : undefined;
  if (fontDict && typeof fontDict.set === 'function') {
    const fakeFontStream = ctx.register(ctx.stream(new Uint8Array([0, 1, 0, 0])));
    const descriptorRef = ctx.register(
      ctx.obj({
        Type: 'FontDescriptor',
        FontName: 'Helvetica',
        Flags: 32,
        FontFile2: fakeFontStream,
      }),
    );
    const toUnicodeRef = ctx.register(
      ctx.stream('/CIDInit /ProcSet findresource begin 12 dict begin begincmap endcmap'),
    );
    fontDict.set(PDFName.of('FontDescriptor'), descriptorRef);
    fontDict.set(PDFName.of('ToUnicode'), toUnicodeRef);
  }
}

function buildXmpXml({ includeDcTitle = true, title = 'Annual Municipal Accessibility Plan', includePdfUa = true } = {}) {
  const titleNode = includeDcTitle
    ? `\n      <dc:title><rdf:Alt><rdf:li xml:lang="x-default">${title}</rdf:li></rdf:Alt></dc:title>`
    : '';
  const uaNode = includePdfUa ? `\n      <pdfuaid:part>1</pdfuaid:part>` : '';
  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/">${titleNode}${uaNode}
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

async function createBaseStructuredDoc(overrides = {}) {
  const {
    lang = 'en-US',
    infoTitle = 'Annual Municipal Accessibility Plan',
    xmpTitle = 'Annual Municipal Accessibility Plan',
    includeDcTitleInXmp = true,
    displayDocTitle = true,
    includePdfUa = true,
    tabsValue = 'S',
    headingRoles = ['H1', 'H2'],
    figureAlt = 'Quarterly compliance bar chart showing 94% completion',
    tableHeaderRole = 'TH',
    tableHasScope = true,
    linkHasStructAndDesc = true,
  } = overrides;

  const pdfDoc = await PDFDocument.create({ updateMetadata: false });
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const page = pdfDoc.addPage([612, 792]);
  const ctx = pdfDoc.context;

  page.drawText('Annual Accessibility Report', { x: 50, y: 720, size: 18, font });
  page.drawText('All public services meet WCAG 2.1 Level AA.', { x: 50, y: 690, size: 12, font });
  await pdfDoc.flush();
  attachValidFontResources(pdfDoc, font);

  if (tabsValue) {
    page.node.set(PDFName.of('Tabs'), PDFName.of(tabsValue));
  }
  page.node.set(PDFName.of('StructParents'), PDFNumber.of(0));

  const structTreeRootRef = ctx.nextRef();
  const docElemRef = ctx.nextRef();
  const childRefs = [];

  headingRoles.forEach((role, idx) => {
    const hRef = ctx.register(
      ctx.obj({
        Type: 'StructElem',
        S: role,
        P: docElemRef,
        Pg: page.ref,
        ActualText: PDFString.of(`Heading ${idx + 1}`),
      }),
    );
    childRefs.push(hRef);
  });

  const pRef = ctx.register(
    ctx.obj({
      Type: 'StructElem',
      S: 'P',
      P: docElemRef,
      Pg: page.ref,
      ActualText: PDFString.of('All public services meet WCAG 2.1 Level AA.'),
    }),
  );
  childRefs.push(pRef);

  const figRef = ctx.register(
    ctx.obj({
      Type: 'StructElem',
      S: 'Figure',
      P: docElemRef,
      Pg: page.ref,
      Alt: PDFString.of(figureAlt),
    }),
  );
  childRefs.push(figRef);

  const tableRef = ctx.nextRef();
  const trRef = ctx.nextRef();
  const cellObj = {
    Type: 'StructElem',
    S: tableHeaderRole,
    P: trRef,
    Pg: page.ref,
  };
  if (tableHeaderRole === 'TH' && tableHasScope) {
    cellObj.A = ctx.register(ctx.obj({ O: 'Table', Scope: 'Column' }));
  }
  const cellRef = ctx.register(ctx.obj(cellObj));
  ctx.assign(
    trRef,
    ctx.obj({
      Type: 'StructElem',
      S: 'TR',
      P: tableRef,
      K: [cellRef],
    }),
  );
  ctx.assign(
    tableRef,
    ctx.obj({
      Type: 'StructElem',
      S: 'Table',
      P: docElemRef,
      K: [trRef],
    }),
  );
  childRefs.push(tableRef);

  let parentTreeNums = [0, docElemRef];
  if (linkHasStructAndDesc) {
    const linkElemRef = ctx.nextRef();
    const linkAnnotRef = ctx.register(
      ctx.obj({
        Type: 'Annot',
        Subtype: 'Link',
        Rect: [50, 650, 220, 670],
        Contents: PDFString.of('Visit ParityPDF procurement guide'),
        StructParent: 1,
        A: { S: 'URI', URI: PDFString.of('https://paritypdf.com/procurement') },
      }),
    );
    page.node.set(PDFName.of('Annots'), ctx.obj([linkAnnotRef]));
    ctx.assign(
      linkElemRef,
      ctx.obj({
        Type: 'StructElem',
        S: 'Link',
        P: docElemRef,
        Pg: page.ref,
        Alt: PDFString.of('Visit ParityPDF procurement guide'),
        K: { Type: 'OBJR', Obj: linkAnnotRef, Pg: page.ref },
      }),
    );
    childRefs.push(linkElemRef);
    parentTreeNums = [0, docElemRef, 1, linkElemRef];
  } else {
    const linkAnnotRef = ctx.register(
      ctx.obj({
        Type: 'Annot',
        Subtype: 'Link',
        Rect: [50, 650, 220, 670],
        A: { S: 'URI', URI: PDFString.of('https://example.org/untagged-link') },
      }),
    );
    page.node.set(PDFName.of('Annots'), ctx.obj([linkAnnotRef]));
  }

  ctx.assign(
    docElemRef,
    ctx.obj({
      Type: 'StructElem',
      S: 'Document',
      P: structTreeRootRef,
      K: childRefs,
    }),
  );

  const parentTreeRef = ctx.register(ctx.obj({ Nums: parentTreeNums }));
  ctx.assign(
    structTreeRootRef,
    ctx.obj({
      Type: 'StructTreeRoot',
      K: [docElemRef],
      ParentTree: parentTreeRef,
      ParentTreeNextKey: parentTreeNums.length / 2,
    }),
  );

  pdfDoc.catalog.set(PDFName.of('StructTreeRoot'), structTreeRootRef);
  pdfDoc.catalog.set(PDFName.of('MarkInfo'), ctx.obj({ Marked: true }));

  if (lang !== null) {
    pdfDoc.setLanguage(lang);
  }
  if (infoTitle !== null) {
    pdfDoc.setTitle(infoTitle, { showInWindowTitleBar: displayDocTitle });
  }

  const xmp = buildXmpXml({
    includeDcTitle: includeDcTitleInXmp,
    title: xmpTitle,
    includePdfUa,
  });
  pdfDoc.catalog.set(
    PDFName.of('Metadata'),
    ctx.register(ctx.stream(xmp, { Type: 'Metadata', Subtype: 'XML' })),
  );

  return pdfDoc.save({ useObjectStreams: false });
}

export const FIXTURE_SPECS = [
  {
    id: '01-tagged-valid-ua',
    fileName: '01-tagged-valid-ua.pdf',
    category: 'Baseline Pass',
    description: 'Compliant synthetic tagged PDF with valid MarkInfo, StructTreeRoot, BCP 47 /Lang, synced XMP dc:title + DisplayDocTitle, Figure Alt, Table TH+Scope, tagged Link, /Tabs /S, and pdfuaid:part=1.',
    expectedFocus: 'tagged_pass (score 100)',
    build: () => createBaseStructuredDoc(),
  },
  {
    id: '02-untagged-searchable',
    fileName: '02-untagged-searchable.pdf',
    category: 'Untagged Searchable',
    description: 'Searchable text PDF missing StructTreeRoot, MarkInfo, /Lang, /Title, and using unembedded Standard 14 Helvetica.',
    expectedFocus: 'untagged_searchable (quickFixEligible: true)',
    build: async () => {
      const pdfDoc = await PDFDocument.create({ updateMetadata: false });
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const page = pdfDoc.addPage([612, 792]);
      page.drawText('Public notice PDF with searchable text but zero accessibility tags.', {
        x: 50,
        y: 700,
        size: 12,
        font,
      });
      return pdfDoc.save({ useObjectStreams: false });
    },
  },
  {
    id: '03-scanned-image-only',
    fileName: '03-scanned-image-only.pdf',
    category: 'Scanned Image-Only',
    description: 'Image-only PDF containing a full-page raster image with zero extractable text (requires OCR).',
    expectedFocus: 'scanned_no_ocr (scanned_ocr: fail)',
    build: async () => {
      const pdfDoc = await PDFDocument.create({ updateMetadata: false });
      const pngImage = await pdfDoc.embedPng(tinyPngBytes());
      const page = pdfDoc.addPage([612, 792]);
      page.drawImage(pngImage, { x: 0, y: 0, width: 612, height: 792 });
      return pdfDoc.save({ useObjectStreams: false });
    },
  },
  {
    id: '04-invalid-lang-bcp47',
    fileName: '04-invalid-lang-bcp47.pdf',
    category: 'Metadata /Lang',
    description: 'Tagged PDF using invalid underscore syntax (/Lang "en_US") instead of valid BCP 47 ("en-US").',
    expectedFocus: 'document_language: fail',
    build: () => createBaseStructuredDoc({ lang: 'en_US' }),
  },
  {
    id: '05-title-filename-no-xmp',
    fileName: '05-title-filename-no-xmp.pdf',
    category: 'Metadata Title/XMP',
    description: 'Tagged PDF with raw filename in /Info /Title ("report_final.pdf") and missing XMP dc:title.',
    expectedFocus: 'document_title: fail',
    build: () =>
      createBaseStructuredDoc({
        infoTitle: 'report_final.pdf',
        includeDcTitleInXmp: false,
      }),
  },
  {
    id: '06-missing-displaydoctitle',
    fileName: '06-missing-displaydoctitle.pdf',
    category: 'ViewerPreferences',
    description: 'Tagged PDF with synced /Info /Title and XMP dc:title, but DisplayDocTitle is false.',
    expectedFocus: 'document_title: fail',
    build: () => createBaseStructuredDoc({ displayDocTitle: false }),
  },
  {
    id: '07-heading-skip-h1-to-h3',
    fileName: '07-heading-skip-h1-to-h3.pdf',
    category: 'Heading Hierarchy',
    description: 'Tagged PDF whose heading sequence jumps from H1 directly to H3 (skipping H2).',
    expectedFocus: 'heading_hierarchy: fail',
    build: () => createBaseStructuredDoc({ headingRoles: ['H1', 'H3'] }),
  },
  {
    id: '08-multiple-h1-warning',
    fileName: '08-multiple-h1-warning.pdf',
    category: 'Heading Best Practice',
    description: 'Tagged PDF with two consecutive H1 tags (valid in PDF/UA-1, advisory WCAG warning).',
    expectedFocus: 'heading_hierarchy: warn',
    build: () => createBaseStructuredDoc({ headingRoles: ['H1', 'H1'] }),
  },
  {
    id: '09-figure-missing-alt',
    fileName: '09-figure-missing-alt.pdf',
    category: 'Figure Alt Text',
    description: 'Tagged PDF containing a <Figure> structure element with whitespace-only /Alt text ("   ").',
    expectedFocus: 'figure_alt_text: fail',
    build: () => createBaseStructuredDoc({ figureAlt: '   ' }),
  },
  {
    id: '10-table-missing-th-scope',
    fileName: '10-table-missing-th-scope.pdf',
    category: 'Table Headers',
    description: 'Tagged PDF containing a <Table> with <TR>/<TD> cells and zero <TH> header cells.',
    expectedFocus: 'table_headers: fail',
    build: () => createBaseStructuredDoc({ tableHeaderRole: 'TD', tableHasScope: false }),
  },
  {
    id: '11-link-missing-structparent',
    fileName: '11-link-missing-structparent.pdf',
    category: 'Links & Annotations',
    description: 'Tagged PDF containing a visible Link annotation with no <Link> StructParent and no /Contents description.',
    expectedFocus: 'links_annotations: fail',
    build: () => createBaseStructuredDoc({ linkHasStructAndDesc: false }),
  },
  {
    id: '12-missing-page-tabs-s',
    fileName: '12-missing-page-tabs-s.pdf',
    category: 'Page Tab Order',
    description: 'Tagged PDF with an interactive annotation on page 1 where /Tabs is set to /R instead of /S.',
    expectedFocus: 'page_tab_order: fail',
    build: () => createBaseStructuredDoc({ tabsValue: 'R' }),
  },
  {
    id: '13-digitally-signed-skip',
    fileName: '13-digitally-signed-skip.pdf',
    category: 'Safety Skip (Signed)',
    description: 'Digitally signed PDF with /SigFlags, /FT /Sig, and /Perms /DocMDP (must skip Quick-Fix to avoid invalidating signature).',
    expectedFocus: 'safetyFlags.isSigned: true, quickFixEligible: false',
    build: async () => {
      const pdfDoc = await PDFDocument.create({ updateMetadata: false });
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const page = pdfDoc.addPage([612, 792]);
      page.drawText('Digitally signed public resolution.', { x: 50, y: 720, size: 12, font });
      const ctx = pdfDoc.context;
      const sigValRef = ctx.register(
        ctx.obj({
          Type: 'Sig',
          Filter: 'Adobe.PPKLite',
          SubFilter: 'adbe.pkcs7.detached',
          ByteRange: [0, 10, 20, 30],
        }),
      );
      const sigFieldRef = ctx.register(
        ctx.obj({
          Type: 'Annot',
          Subtype: 'Widget',
          FT: 'Sig',
          T: PDFString.of('Signature1'),
          V: sigValRef,
          Rect: [50, 600, 200, 640],
        }),
      );
      pdfDoc.catalog.set(
        PDFName.of('AcroForm'),
        ctx.obj({ SigFlags: 3, Fields: [sigFieldRef] }),
      );
      pdfDoc.catalog.set(PDFName.of('Perms'), ctx.obj({ DocMDP: sigValRef }));
      return pdfDoc.save({ useObjectStreams: false });
    },
  },
  {
    id: '14-owner-encrypted-no-a11y-skip',
    fileName: '14-owner-encrypted-no-a11y-skip.pdf',
    category: 'Safety Skip (Encrypted)',
    description: 'Owner-encrypted PDF with contentAccessibility=false (/P bit 10 disabled; must skip Quick-Fix).',
    expectedFocus: 'accessibility_permissions: fail, isEncrypted: true, quickFixEligible: false',
    build: async () => {
      const pdfDoc = await PDFDocument.create({ updateMetadata: false });
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const page = pdfDoc.addPage([612, 792]);
      page.drawText('Owner-restricted PDF with accessibility bit disabled.', {
        x: 50,
        y: 720,
        size: 12,
        font,
      });
      pdfDoc.encrypt({
        userPassword: '',
        ownerPassword: 'owner-fixture-password',
        permissions: {
          printing: 'highResolution',
          modifying: false,
          contentAccessibility: false,
        },
      });
      return pdfDoc.save({ useObjectStreams: false });
    },
  },
  {
    id: '15-dynamic-xfa-skip',
    fileName: '15-dynamic-xfa-skip.pdf',
    category: 'Safety Skip (Dynamic XFA)',
    description: 'PDF containing a dynamic /AcroForm /XFA XML stream (must skip automated incremental repair).',
    expectedFocus: 'safetyFlags.isXfa: true, quickFixEligible: false',
    build: async () => {
      const pdfDoc = await PDFDocument.create({ updateMetadata: false });
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const page = pdfDoc.addPage([612, 792]);
      page.drawText('Legacy dynamic XFA form fixture.', { x: 50, y: 720, size: 12, font });
      const ctx = pdfDoc.context;
      const xfaStreamRef = ctx.register(
        ctx.stream('<xdp:xdp xmlns:xdp="http://ns.adobe.com/xdp/"/>'),
      );
      pdfDoc.catalog.set(
        PDFName.of('AcroForm'),
        ctx.obj({ Fields: [], XFA: xfaStreamRef }),
      );
      return pdfDoc.save({ useObjectStreams: false });
    },
  },
];
