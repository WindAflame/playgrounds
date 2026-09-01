# fastapi-openapi

Playground to test different API doc UIs rendered from the OpenAPI spec that FastAPI generates.

## Doc UIs

| Route | UI | Source |
| --- | --- | --- |
| `/swaggerui` | Swagger UI | [openapipages](https://pypi.org/project/openapipages/) (PyPI) |
| `/elements` | Elements | [openapipages](https://pypi.org/project/openapipages/) (PyPI) |
| `/rapidoc` | RapiDoc | [openapipages](https://pypi.org/project/openapipages/) (PyPI) |
| `/redoc` | ReDoc | [openapipages](https://pypi.org/project/openapipages/) (PyPI) |
| `/scalar` | Scalar | [openapipages](https://pypi.org/project/openapipages/) (PyPI) |
| `/zudoku` | Zudoku | Custom, not in `openapipages` — see [app/openapipages/zudoku.py](app/openapipages/zudoku.py) |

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
