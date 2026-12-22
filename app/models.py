from pydantic import BaseModel, HttpUrl
from typing import List, Optional

class Project(BaseModel):
    slug: str
    title: str
    description: str
    technologies: List[str]
    repo_url: Optional[HttpUrl] = None
    live_url: Optional[HttpUrl] = None
    # Where the project is published as a package, e.g. its PyPI page
    package_url: Optional[HttpUrl] = None
    # Path of the project's own page on this site, e.g. "/projects/steptrace"
    walkthrough: Optional[str] = None
    # Static-relative path to a card thumbnail, e.g. "assets/images/projects/llm-assistant.png"
    image: Optional[str] = None
