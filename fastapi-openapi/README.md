# fastapi-openapi

Playground to test different API doc UIs rendered from the OpenAPI spec that FastAPI generates.

## Doc UIs

| Route | UI | Upstream project | Integration |
| --- | --- | --- | --- |
| `/swaggerui` | Swagger UI | [swagger-api/swagger-ui](https://github.com/swagger-api/swagger-ui) | [openapipages](https://pypi.org/project/openapipages/) (PyPI) |
| `/elements` | Elements | [stoplightio/elements](https://github.com/stoplightio/elements) | [openapipages](https://pypi.org/project/openapipages/) (PyPI) |
| `/rapidoc` | RapiDoc | [rapi-doc/RapiDoc](https://github.com/rapi-doc/RapiDoc) | [openapipages](https://pypi.org/project/openapipages/) (PyPI) |
| `/redoc` | ReDoc | [Redocly/redoc](https://github.com/Redocly/redoc) | [openapipages](https://pypi.org/project/openapipages/) (PyPI) |
| `/scalar` | Scalar | [scalar/scalar](https://github.com/scalar/scalar) | [openapipages](https://pypi.org/project/openapipages/) (PyPI) |
| `/zudoku` | Zudoku | [zuplo/zudoku](https://github.com/zuplo/zudoku) | Custom, not in `openapipages` — see [app/openapipages/zudoku.py](app/openapipages/zudoku.py) |
| `/openapi-explorer` | OpenAPI Explorer | [Authress-Engineering/openapi-explorer](https://github.com/Authress-Engineering/openapi-explorer) | Custom, not in `openapipages` — see [app/openapipages/openapi_explorer.py](app/openapipages/openapi_explorer.py) |

The spec itself is served at `/openapi.json` (custom route, `servers` set to an absolute URL for "try it" support).

## Install

Requirements:

- [astral/uv](https://docs.astral.sh/uv/)

```bash
uv sync
```

## Run

```bash
uv run fastapi dev app/main.py
```
