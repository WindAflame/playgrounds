from dataclasses import dataclass

from openapipages.base import Base
from typing_extensions import Annotated, Doc


@dataclass
class Zudoku(Base):
    """Alternative API docs using Zudoku."""

    js_url: Annotated[
        str,
        Doc(
            """
            The URL to use to load the Zudoku JavaScript.
            It is normally set to a CDN URL.
            """,
        ),
    ] = "https://cdn.zudoku.dev/latest/main.js"

    favicon_url: Annotated[
        str,
        Doc(
            """
            The URL of the favicon to use. It is normally shown in the browser tab.
            """,
        ),
     ] = "https://cdn.zudoku.dev/logos/favicon.svg"

    css_url: Annotated[
        str,
        Doc(
            """
            The URL to use to load the Zudoku CSS.
            It is normally set to a CDN URL.
            """,
        ),
    ] = "https://cdn.zudoku.dev/latest/zudoku.css"

    def render(self) -> str:
        """Generate and return the HTML response that loads Zudoku for the alternative API docs.

        Returns:
            str: The HTML response as a string that loads Zudoku for the alternative API docs.
        """
        self.head_js_urls.insert(0, self.js_url)
        self.head_css_urls.insert(0, self.css_url)
        html_template = self.get_html_template()
        return html_template.format(
            title=self.title,
            favicon_url=self.favicon_url,
            openapi_url=self.openapi_url,
            head_css_str=self.get_head_css_str(),
            head_js_str=self.get_head_js_str(),
            tail_js_str=self.get_tail_js_str(),
        )

    def get_html_template(self) -> str:
        """Return the HTML template for the alternative API docs using Zudoku."""
        return """
        <!doctype html>
        <html>
            <head>
                <title>{title}</title>
                <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />

                <link rel="icon" type="image/svg+xml" href="{favicon_url}" />
                {head_css_str}
                {head_js_str}
            </head>
            <body>
                <div data-api-url="{openapi_url}"></div>
                {tail_js_str}
            </body>
        </html>
        """

    def get_head_js_str(self) -> str:
        """Return JavaScript tags with type="module" for Zudoku."""
        return "\n".join([
            f'<script type="module" src="{url}" crossorigin></script>'
            for url in self.head_js_urls
        ]) if self.head_js_urls else ""

    def get_head_css_str(self) -> str:
        """Return CSS tags with crossorigin for Zudoku."""
        return "\n".join([
            f'<link rel="stylesheet" href="{url}" crossorigin />'
            for url in self.head_css_urls
        ])