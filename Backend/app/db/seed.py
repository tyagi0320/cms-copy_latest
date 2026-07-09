from app.utils.cms_constants import ALLOWED_BLOCK_TYPES

DEFAULT_TEMPLATES = [
    {
        "name": "Basic Article",
        "schema": {
            "allowed_blocks": ["text", "image"],
            "limits": {
                "max_sections": 5,
                "max_columns_per_section": 2,
                "max_blocks_per_column": 4,
            },
        },
    },
    {
        "name": "Rich Media Post",
        "schema": {
            "allowed_blocks": ["text", "image", "video"],
            "limits": {
                "max_sections": 8,
                "max_columns_per_section": 3,
                "max_blocks_per_column": 5,
            },
        },
    },
    {
        "name": "Simple Blog",
        "schema": {
            "allowed_blocks": ["text", "image"],
            "limits": {
                "max_sections": 3,
                "max_columns_per_section": 1,
                "max_blocks_per_column": 3,
            },
        },
    },
    {
        "name": "Feature Showcase",
        "schema": {
            "allowed_blocks": ["text", "image", "video"],
            "limits": {
                "max_sections": 10,
                "max_columns_per_section": 4,
                "max_blocks_per_column": 6,
            },
        },
    },
    {
        "name": "Newsletter",
        "schema": {
            "allowed_blocks": ["text", "image"],
            "limits": {
                "max_sections": 6,
                "max_columns_per_section": 2,
                "max_blocks_per_column": 4,
            },
        },
    },
]


def seed_templates(db):
    from app.models.cms import Template

    existing_names = {t.name for t in db.query(Template).all()}

    for tpl in DEFAULT_TEMPLATES:
        if tpl["name"] not in existing_names:
            template = Template(
                name=tpl["name"],
                schema=tpl["schema"],
            )
            db.add(template)

    db.commit()