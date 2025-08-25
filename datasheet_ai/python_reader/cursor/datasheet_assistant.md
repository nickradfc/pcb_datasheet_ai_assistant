goal: ship a working proof-of-concept that ingests a PDF datasheet, extracts tables + verbatim text with provenance, maps to a family schema via deterministic rules with OpenAI fallback, validates, and serves results via a tiny FastAPI.
scope: local disk + SQLite only. single-process. easy to run in Cursor.

1) High-level architecture
flowchart TD
    A[PDF / HTML / Image\nInput] --> B[Ingestion Service\n(PyMuPDF/pdfplumber)]
    B --> C[Preprocess (light)\n(page stats only)]
    C --> D[Layout Detection\n(PyMuPDF blocks)]
    C --> E[Table Extraction\npdfplumber (vector)]
    D -->|blocks+coords| G[Raw Builder\nverbatim+provenance]
    E -->|tables+cells+coords| G
    G -->|raw_verbatim JSON| H[(Local FS: ./data)]
    G -->|index row| I[(SQLite)]
    G --> J[Family Classifier\n(rules; POC default RESISTOR)]
    J --> K[Adapter Registry\n(YAML + JSON Schema)]
    K --> L[Mapper Service\nsynonyms + OpenAI fallback]
    L --> M[Validation Engine\npydantic/jsonschema + rules]
    M --> N[Normalized Layer\n(optional parsers)]
    N --> O[(SQLite JSONB-ish via text) ]
    M --> P[Issues / Warnings JSON]
    O --> R[Exporters\n(JSON via API)]
    subgraph Observability
    S[Logging & Traces]:::obs
    T[Metrics (basic counters)]:::obs
    end
    classDef obs fill:#eef,stroke:#99c;
    A --> S
    L --> S
    M --> S
    R --> S


ASCII:

[PDF] -> [Ingest: PyMuPDF/pdfplumber]
           |--> [Blocks] ----\
           |--> [Tables] -----+--> [Raw + provenance] -> ./data + SQLite index
                                      |
                               [Family & Adapter]
                                      |
                        [Mapper (synonyms -> LLM fallback)]
                                      |
                             [Validation -> Issues]
                                      |
                         [Normalized (optional) -> API]

2) Tech stack

Python 3.11+

FastAPI + Uvicorn

PyMuPDF (fitz) — pages + text blocks + bboxes

pdfplumber — simple table extraction (vector PDFs)

OpenAI Python SDK — optional mapping fallback (JSON-safe)

SQLite + SQLAlchemy — tiny index

Pydantic v2 — artifacts & validation models

PyYAML — adapter registry (per family)

structlog — JSON logs

POC skips OCR/table-transformer. Add later if needed.

3) Repository layout
datasheet-pipeline/
  apps/
    api/
      main.py
  libs/
    common/
      config.py
      logging.py
      models.py
      storage.py
      db.py
      utils.py
    parsing/
      ingest.py
      layout.py
      tables.py
      rawbuilder.py
    adapters/
      loader.py
      families/
        resistor.yaml
    mapping/
      synonyms.py
      mapper.py
      llm_client.py
    validation/
      engine.py
    normalize/
      normalizers.py
  models/
    resistor.schema.json
  tests/
    data/      # test PDFs land here
  .env.sample
  requirements.txt
  README.md

4) Environment & dependencies

requirements.txt

fastapi==0.112.0
uvicorn[standard]==0.30.5
pydantic==2.8.2
pydantic-settings==2.4.0
SQLAlchemy==2.0.32
structlog==24.1.0
PyMuPDF==1.24.7
pdfplumber==0.11.0
python-dotenv==1.0.1
PyYAML==6.0.2
openai==1.46.0


.env.sample

OPENAI_API_KEY=sk-xxx
USE_LLM_MAPPING=true           # set false to disable LLM fallback
FAMILY_MODEL=gpt-4o-mini
MAP_MODEL=gpt-4o
DATA_DIR=./data
SQLITE_URL=sqlite:///./local.db
LOG_LEVEL=INFO


Setup (Cursor terminal)

python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.sample .env   # fill OPENAI_API_KEY or set USE_LLM_MAPPING=false

5) Data contracts (artifacts)

Raw artifact: pages, verbatim blocks, tables with page + bbox + (row,col) provenance.

Mapped artifact: adapter-aware fields (deterministic mapping) + optional LLM fallback; each mapped value retains provenance.

Validation artifact: ok + issues[] (code, severity, message, provenance).

Normalized artifact (optional): parsed dim examples (value, tol, unit) without changing raw.

All artifacts are JSON under ./data/{doc_id}/.

6) Ingestion, parsing & raw builder

Ingest: hash PDF bytes → doc_id; store under ./data/{doc_id}/original.pdf.

Layout: PyMuPDF blocks (type=paragraph), keep bboxes.

Tables: pdfplumber extract_tables() (vector PDFs); record naive page bbox for cells (fine for POC).

Raw builder: raw.json with pages, blocks, tables.

Performance: single process; typical PDF < 1s.

7) Family + adapter registry

POC: force family=RESISTOR to exercise end-to-end flow.

Adapters live in libs/adapters/families/*.yaml:

schema_ref: JSON Schema file under /models.

synonyms: regex → canonical key.

version: semver for cache keys later.

Example resistor.yaml (POC minimal):

family: RESISTOR
version: 0.1.0
schema_ref: resistor.schema.json
synonyms:
  "^Power(.*)$|^Rated\\s*Power$|^PWR$": "power"
  "^Operating\\s*Temperature(.*)$": "operating_temperature_range"
  "^Maximum\\s*Working\\s*Voltage$": "maximum_working_voltage"
  "^Maximum\\s*Overload\\s*Voltage$": "maximum_overload_voltage"
  "Dielectric\\s*Withstanding\\s*Voltage": "dielectric_withstanding_voltage"
  "^Resistance\\s*Range": "resistance_range"
  "T\\.?C\\.?R|Temperature\\s*Coefficient": "temperature_coefficient"
  "Jumper.*Criteria": "jumper_criteria"
  "Current|Rated\\s*Current|Max\\s*Current": "currents"

8) Mapper (synonyms → optional LLM)

Deterministic phase: resolve headers via regex synonyms; build {canonical_header: [cells...]} with provenance.

Score: if ≥ 0.8 (most columns mapped) or USE_LLM_MAPPING=false → accept deterministic result.

LLM fallback: Single table (POC) → Markdown; call OpenAI JSON tool with adapter schema. Output merged into mapped artifact.

Safety: 0 temperature, tool-forced JSON, preserve verbatim text; never create fields without provenance.

9) Validation (POC)

Ensure fields present.

Add cheap unit/symbol checks later (e.g., ensure symbols like °C, Ω, ± preserved).

Emit issues[] with code/severity/message/provenance.

10) Normalization (optional)

Demonstrate 1–2 parsers:

"1.0 mm ±0.1 mm" → {value:1.0,tol:0.1,unit:"mm"}

Keep under normalized.json and never overwrite raw/mapped.

11) API (FastAPI)
Endpoints

POST /ingest — multipart PDF upload → {doc_id}

GET /documents/{doc_id} — meta + artifact names

GET /documents/{doc_id}/artifacts?kind=raw|mapped|normalized|validation — artifact JSON

Optional (handy for your test URLs): add POST /ingest_url to fetch remote PDFs (see below).

Run
uvicorn apps.api.main:app --reload

12) Testing & development — use these two PDFs

Place both PDFs in tests/data/ for easy local uploads:

Würth Elektronik LED series:
https://www.we-online.com/components/products/datasheet/4181212708xx.pdf

Yageo RC_L resistor series:
https://www.yageo.com/upload/media/product/products/datasheet/rchip/PYu-RC_Group_51_RoHS_L_12.pdf

Download
mkdir -p tests/data
curl -L "https://www.we-online.com/components/products/datasheet/4181212708xx.pdf" -o tests/data/4181212708xx.pdf
curl -L "https://www.yageo.com/upload/media/product/products/datasheet/rchip/PYu-RC_Group_51_RoHS_L_12.pdf" -o tests/data/PYu-RC_Group_51_RoHS_L_12.pdf

Ingest via file upload
# 1) Würth LED
curl -F "file=@tests/data/4181212708xx.pdf" http://127.0.0.1:8000/ingest
# -> {"doc_id":"<hash>"}

# 2) Yageo resistor
curl -F "file=@tests/data/PYu-RC_Group_51_RoHS_L_12.pdf" http://127.0.0.1:8000/ingest

Inspect artifacts
# Replace <doc_id> with response hash
curl "http://127.0.0.1:8000/documents/<doc_id>"
curl "http://127.0.0.1:8000/documents/<doc_id>/artifacts?kind=raw"        | jq .
curl "http://127.0.0.1:8000/documents/<doc_id>/artifacts?kind=mapped"     | jq .
curl "http://127.0.0.1:8000/documents/<doc_id>/artifacts?kind=validation" | jq .

(Optional) Add /ingest_url for quick remote testing

Add to apps/api/main.py:

from fastapi import Body
import httpx

@app.post("/ingest_url")
async def ingest_url(payload: dict = Body(...)):
    url = payload.get("url")
    if not url: raise HTTPException(400, "url required")
    async with httpx.AsyncClient(follow_redirects=True, timeout=60) as client:
        r = await client.get(url)
        if r.status_code != 200 or "pdf" not in r.headers.get("content-type","").lower():
            raise HTTPException(400, "failed to fetch PDF")
        pdf_bytes = r.content
    # reuse ingest() flow
    from libs.parsing.ingest import ingest_pdf
    from libs.parsing.layout import extract_blocks
    from libs.parsing.tables import extract_tables
    from libs.parsing.rawbuilder import build_and_store_raw
    from libs.common.storage import load_json, save_json
    from libs.mapping.mapper import map_document
    from libs.validation.engine import validate
    from libs.normalize.normalizers import normalize_maybe
    from libs.common.db import SessionLocal, Document

    doc_id, path = ingest_pdf(pdf_bytes, url.split("/")[-1])
    pages, blocks = extract_blocks(path)
    tables = extract_tables(path)
    raw_path = build_and_store_raw(doc_id, pages, blocks, tables)
    family = "RESISTOR"  # POC default; switch to rules later
    mapped_path = map_document(doc_id, load_json(doc_id, "raw"), family)
    mapped = load_json(doc_id, "mapped")
    validation = validate(doc_id, family, mapped)
    validation_path = save_json(doc_id, "validation", validation)
    normalized = normalize_maybe(mapped)
    normalized_path = save_json(doc_id, "normalized", normalized)

    db = SessionLocal()
    db.merge(Document(id=doc_id, name=url, family=family,
                      raw_path=raw_path, mapped_path=mapped_path,
                      validation_path=validation_path, normalized_path=normalized_path,
                      status="validated"))
    db.commit(); db.close()
    return {"doc_id": doc_id}


Use it:

curl -X POST http://127.0.0.1:8000/ingest_url \
  -H "content-type: application/json" \
  -d '{"url":"https://www.we-online.com/components/products/datasheet/4181212708xx.pdf"}'

curl -X POST http://127.0.0.1:8000/ingest_url \
  -H "content-type: application/json" \
  -d '{"url":"https://www.yageo.com/upload/media/product/products/datasheet/rchip/PYu-RC_Group_51_RoHS_L_12.pdf"}'

13) Logging & observability (POC)

JSON logs via structlog with keys: doc_id, stage, page, table_idx.

Basic counters (log-only) for: tables_extracted, llm_calls, validation_errors.

14) What’s deliberately not in POC

OCR (PaddleOCR/DocTR) & image cleanup.

Table detection on scanned PDFs (Table Transformer).

Reviewer UI (PDF.js overlays).

Queues / workers / S3 / k8s.

Multi-family classification (hard-coded to RESISTOR).

These come next after baseline signal is validated on your two test PDFs.

15) Roadmap after POC

Family classifier: keywords → small LLM fallback.

OCR + scanned tables: PaddleOCR + Table Transformer.

Reviewer UI: PDF.js with bbox overlays; accept fixes; persist.

Adapters: add LED, connector, regulator; grow schemas.

Validation: stronger cross-checks; unit symbol audits.

Normalization: pint-based conversions; add machine-readable ranges.

Store: MinIO/S3 + Postgres; job orchestration.

Exports: CSV/Parquet + parametric search index.