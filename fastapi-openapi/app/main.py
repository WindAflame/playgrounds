from openapipages import Elements, RapiDoc, ReDoc, Scalar, SwaggerUI
from .openapipages.zudoku import Zudoku
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(docs_url=None, redoc_url=None)

# Ajouter CORS middleware pour permettre à Zudoku de charger l'OpenAPI spec
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/swaggerui", response_class=HTMLResponse, include_in_schema=False)
def get_swaggerui() -> str:
    return SwaggerUI(title="Swagger UI").render()

@app.get("/elements", response_class=HTMLResponse, include_in_schema=False)
def get_elements() -> str:
    return Elements(title="Elements").render()

@app.get("/rapidoc", response_class=HTMLResponse, include_in_schema=False)
def get_rapidoc() -> str:
    return RapiDoc(title="RapiDoc").render()

@app.get("/redoc", response_class=HTMLResponse, include_in_schema=False)
def get_redoc() -> str:
    return ReDoc(title="ReDoc").render()

@app.get("/scalar", response_class=HTMLResponse, include_in_schema=False)
def get_scalar() -> str:
    return Scalar(title="Scalar").render()

@app.get("/zudoku", response_class=HTMLResponse, include_in_schema=False)
def get_zudoku(request: Request) -> str:
    # Créer une URL absolue pour l'OpenAPI spec
    openapi_url = request.url_for("openapi")
    return Zudoku(title="Zudoku", openapi_url=str(openapi_url)).render()