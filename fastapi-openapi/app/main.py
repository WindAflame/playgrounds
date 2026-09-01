from openapipages import Elements, RapiDoc, ReDoc, Scalar, SwaggerUI
from .openapipages.openapi_explorer import OpenApiExplorer
from .openapipages.zudoku import Zudoku
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)

# Add CORS middleware to allow Zudoku to load the OpenAPI spec
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/openapi.json", include_in_schema=False)
def get_openapi_schema(request: Request) -> dict:
    # `servers` must be an absolute URL: without it, 
    # Zudoku cannot construct the URL for requests sent from its interface ("try it") 
    # and fails with "Failed to construct 'URL': Invalid base URL".
    schema = app.openapi()
    return {**schema, "servers": [{"url": str(request.base_url).rstrip("/")}]}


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
    openapi_url = str(request.base_url).rstrip("/") + "/openapi.json"
    return Zudoku(title="Zudoku", openapi_url=openapi_url).render()

@app.get("/openapi-explorer", response_class=HTMLResponse, include_in_schema=False)
def get_openapi_explorer() -> str:
    return OpenApiExplorer(title="OpenAPI Explorer").render()

@app.get("/")
def read_root() -> dict:
    """Test route to verify the API."""
    return {"message": "Welcome to the OpenAPI Pages!", "status": "ok"}

@app.get("/hello/{name}")
def hello(name: str) -> dict:
    """Test route with a parameter."""
    return {"message": f"Hello {name}!"}