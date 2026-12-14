--- DOCUMENT METADATA ---
document_id: DOC-000-REGISTRY
source_file: All 7 Product Brochures in Source/Katalog Produk/
source_type: canonical_alias_registry_and_n8n_guide
publisher: PT Len Industri (Persero) / DEFEND ID
security_classification: INTERNAL_PRODUCT_CATALOG
standard_compliance: ISO 8000 (Data Quality & Provenance), PRISM AI MVP SRS
language: en
---

=== PRISM AI CLEAN OCR CORPUS OVERVIEW ===

This folder (data_clean/) contains clean, UTF-8, text-only OCR transcriptions of all 7 product brochure PDFs from PT Len Industri (Persero) / DEFEND ID.
All stylized header OCR glitches, encoding artifacts, and source typos have been normalized into clean plain text while strictly preserving original factual statements and technical specifications.
Diagram contents (system architectures, interfaces, and sensor networks) have been transcribed into explicit structured text sections labeled [DIAGRAM CONTEXT] so vector embeddings can retrieve information originally locked inside graphics.

No unstated technical values or quantitative specifications were invented. Where a brochure omits numeric metrics (such as weight, power, range, or dimensions), the file explicitly records:
[NOT SPECIFIED IN BROCHURE - REQUIRES PO TACIT KNOWLEDGE]

=== FILE INVENTORY (7 BROCHURE TRANSCRIPTS + 1 REGISTRY) ===

1. 01_AXYS-ISR_English_Ver.txt
   Source PDF: AXYS-ISR English Ver.pdf (1 page)
   SHA-256: DEAAB04D236FB2A3B9B8117060B5A7870C6D65C11FBD178A87252BB9CB7DDE5E
   Canonical Product: AXYS-ISR (ISR Command Control System)
   Quantitative Specs: NOT_SPECIFIED_IN_BROCHURE

2. 02_AXYS-MS_CTDLS_Eng_Ver.txt
   Source PDF: AXYS-MS CTDLS Eng Ver.pdf (1 page)
   SHA-256: FB422F8A1CF45640D5834A89BC60A1DBB71EFBD3236EAD6E15F62BD653D1BD0E
   Canonical Product: AXYS-MS (MPA Mission System / CTDLS AXYS-MS)
   Quantitative Specs: NOT_SPECIFIED_IN_BROCHURE

3. 03_CMS_MANDHALA_MK2_Eng_Ver.txt
   Source PDF: CMS Eng Ver.pdf (1 page)
   SHA-256: D07064358044318845196840930E54CE889FF27AD2074600B858FE5F72FCEF5C
   Canonical Product: MANDHALA (MK2) Combat Management System (also cataloged as AXYS-CMS / MANDHALA-NG)
   Quantitative Specs: AVAILABLE (display, dimensions, weight, power, network, operator controls)

4. 04_NDDU_CENTRINAV_Eng_Ver.txt
   Source PDF: NDDU Eng Ver.pdf (1 page)
   SHA-256: 8E60F63C03A08EFC2903529ECEC4116C58A011B61A633F5FDF2EBD66A5EAF816
   Canonical Product: CENTRINAV (Navigation Data Distribution System / NDDU)
   Quantitative Specs: AVAILABLE (update frequency, port counts, protocols, hardware interfaces)

5. 05_OMNICOM-GB.txt
   Source PDF: OMNICOM-GB.pdf (1 page)
   SHA-256: 478607286DFDE8E8672665F5B8C44A414F45B27C6BFA5B5C775EFADF354994B5
   Canonical Product: OMNICOM-GB (Voice and Video Communication System / Integrated Communication System - Ground Base Version)
   Quantitative Specs: NOT_SPECIFIED_IN_BROCHURE (see also Catalog Page 11 for EUROCAE ED-137 compliance)

6. 06_TDL_Link_ID_Eng_Ver_update.txt
   Source PDF: TDL Eng Ver_update.pdf (1 page)
   SHA-256: E8B72DFBD32C1C81302F63D9129A80DA89159C156F68E5CA3F4DCE042BC6CEAB
   Canonical Product: Link ID (National Tactical Data Link / TDL)
   Quantitative Specs: NOT_SPECIFIED_IN_BROCHURE

7. 07_Brosur_PT_Len_Industri_DEFEND_ID_2025.txt
   Source PDF: Brosur PT Len Industri (2).pdf (22 pages, DEFEND ID 2025 Electronic System Catalog)
   SHA-256: F910C63B658DD96604CEFB40B35C55D87505959DD0BF71A84F75BF9DCE4B94D7
   Products Covered: 17 PT Len Electronic System products (AXYS-CMS, AEROBAIT TD120/TD170, DID 3.11, AUTACS FCC/GCS, AEROSIGHT, OMNICOM-GB, OMNICOM-NV, OMNICOM-MP, LINK ID, AXYS-MS, AXYS-ISR, AXYS-MD, MINDS, MAESTRO, XMover, CENTRINAV, SPRINT)
   Quantitative Specs: PARTIAL (available for AEROBAIT, DID 3.11, AUTACS, AEROSIGHT, OMNICOM-NV, OMNICOM-MP, CENTRINAV, SPRINT; omitted for AXYS-CMS, OMNICOM-GB, LINK ID, AXYS-MS, AXYS-ISR, AXYS-MD, MINDS, MAESTRO, XMover)

=== CANONICAL PRODUCT AND ALIAS REGISTRY (ISO 8000 NAMING DRIFT RESOLUTION) ===

1. Canonical: MANDHALA (MK2) Combat Management System
   Aliases: CMS, AXYS-CMS, AXYS - CMS, MANDHALA-NG, MANDHALA - NG, Mandhala-Mk2, Combat Management System
   Notes: Standalone brochure (CMS Eng Ver.pdf) uses "MANDHALA (MK2)" with full hardware specs; 2025 catalog (p.03) uses "AXYS - CMS" and "MANDHALA - NG" focusing on warfare/interoperability functions.

2. Canonical: CENTRINAV
   Aliases: NDDU, Navigation Data Distribution Unit, Navigation Data Distribution System
   Notes: Standalone filename is NDDU Eng Ver.pdf and system diagram is titled "Konfigurasi Umum Sistem NDDU", while the product brand name is CENTRINAV. Standalone file includes "Up to 20 Gigabit Ethernet Ports with Unlimited Clients" which is omitted in the 2025 catalog (p.19); 2025 catalog adds aviation domain, INS, GPS time / IRIG-B synchronization, and Custom Input Injection.

3. Canonical: OMNICOM-NV
   Aliases: OMNICOM - NV, OMNICORE - NV, Integrated Communication System - Naval Version, Naval ICS
   Notes: Catalog page 12 (Catalog p.10) header states "OMNICOM - NV", while one body paragraph contains naming drift "OMNICORE - NV". Both refer to the exact same Naval ICS product.

4. Canonical: OMNICOM-GB
   Aliases: OMNICOM - GB, Voice and Video Communication System, Integrated Communication System - Ground Base Version
   Notes: Standalone brochure focuses on IP/VoIP Voice + WebRTC Video features; 2025 catalog (p.09) highlights Ground-to-Ground / Ground-to-Air mission-critical comms and EUROCAE ED-137 compliance.

5. Canonical: OMNICOM-MP
   Aliases: OMNICOM - MP, Integrated Communication System - Mobile Platform Version, Armored Vehicle Intercom

6. Canonical: Link ID
   Aliases: LINK ID, Link-ID, TDL, Tactical Data Link, National Tactical Data Link

7. Canonical: AXYS-ISR
   Aliases: AXYS - ISR, ISR Command Control System, ISR C2 System

8. Canonical: AXYS-MS
   Aliases: AXYS - MS, CTDLS AXYS-MS, MPA Mission System, Maritime Patrol Aircraft Mission System

9. Canonical: AXYS-MD
   Aliases: AXYS - MD, Joint Tactical Command Control, JTC2, ARMY JTC2, AIRFORCE JTC2, NAVAL JTC2

10. Canonical: AEROBAIT
    Aliases: Target Drone, AEROBAIT TD120, AEROBAIT TD170, TD120, TD170

11. Canonical: DID 3.11
    Aliases: DID 3.11 UAV, Tactical Class UAV, Unmanned Aerial Vehicle

12. Canonical: AUTACS
    Aliases: AUTACS-FCC, AUTACS-GCS, UAV Flight Control Computer, Flight Control Computer, Ground Control Station

13. Canonical: AEROSIGHT
    Aliases: Intelligent Surveillance System, VTOL UAV

14. Canonical: MINDS
    Aliases: Multi-Intelligence Decision Support System, Multi-INT DSS

15. Canonical: MAESTRO
    Aliases: Integrated Asset Management System, Asset Management and MRO System

16. Canonical: XMover
    Aliases: X-Mover, Fleet Management System, Public Transport and Logistics Fleet Management

17. Canonical: SPRINT
    Aliases: Tactical Electric Trail Motorcycle, Tactical Electric Motorcycle

=== RECOMMENDED N8N RAG INGESTION CONFIGURATION ===

1. File Loader:
   - Node: "Read/Write Files from Disk" (Pattern: data_clean/*.txt)
   - Optional exclusion: Exclude 00_README_and_Alias_Registry.txt from product-chunk vector store if you only want product documents indexed, OR keep it indexed to improve alias/cross-reference retrieval.
   - Node: "Extract from File" -> Operation: "Extract from Text File" (Encoding: utf8).

2. Text Splitting Strategy (Zero Cross-Product Bleed):
   - Primary structural delimiter: "--- PRODUCT BOUNDARY ---"
   - Secondary delimiter: "=== PAGE "
   - Recommended n8n Node: "Recursive Character Text Splitter"
     * Chunk Size: 1200 characters (or 300-400 tokens)
     * Chunk Overlap: 180 characters
     * Separators (in order): ["--- PRODUCT BOUNDARY ---", "=== PAGE ", "\n\n", "\n", " "]
   - For maximum precision on 07_Brosur_PT_Len_Industri_DEFEND_ID_2025.txt: split first on "--- PRODUCT BOUNDARY ---" using a Code node so each product gets its own metadata fields (canonical_product, source_file, page_number, sha256) attached directly to the Vector Store payload before sub-chunking.

3. Metadata Filtering for PRISM AI Guardrails:
   - Store document_id, source_file, source_sha256, canonical_product, aliases, and page_number in pgvector / Qdrant metadata JSONB columns.
   - Use quantitative_specs_status to trigger PRISM AI's gap-disclosure rule whenever a user asks for numeric specs on products marked NOT_SPECIFIED_IN_BROCHURE.
