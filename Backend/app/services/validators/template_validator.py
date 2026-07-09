from typing import Dict, Any
from app.utils.cms_constants import ALLOWED_BLOCK_TYPES

# Exception
class TemplateValidationError(Exception):
    """Custom exception for template validation failures"""
    def __init__(self, message: str):
        super().__init__(message)

# Main Validator
def validate_template_schema(schema: Dict[str, Any]):
    """
    Validates template schema before saving in DB
    """

    if not isinstance(schema, dict):
        raise TemplateValidationError("Template schema must be a dictionary")

    # Required keys
    if "allowed_blocks" not in schema:
        raise TemplateValidationError("Missing 'allowed_blocks'")

    if "limits" not in schema:
        raise TemplateValidationError("Missing 'limits'")

    allowed_blocks = schema["allowed_blocks"]
    limits = schema["limits"]

    validate_allowed_blocks(allowed_blocks)
    validate_limits(limits)

# Allowed Blocks
def validate_allowed_blocks(blocks: Any):
    if not isinstance(blocks, list) or not blocks:
        raise TemplateValidationError(
            "'allowed_blocks' must be a non-empty list"
        )

    for block in blocks:
        if not isinstance(block, str):
            raise TemplateValidationError(
                "Each block type in 'allowed_blocks' must be a string"
            )

        if block not in ALLOWED_BLOCK_TYPES:
            raise TemplateValidationError(
                f"Unsupported block type '{block}' in template"
            )

# Limits Validation
def validate_limits(limits: Any):
    if not isinstance(limits, dict):
        raise TemplateValidationError("'limits' must be a dictionary")

    allowed_limit_keys = {
        "max_sections",
        "max_columns_per_section",
        "max_blocks_per_column"
    }

    for key, value in limits.items():

        if key not in allowed_limit_keys:
            raise TemplateValidationError(
                f"Invalid limit key '{key}'"
            )

        if not isinstance(value, int) or value <= 0:
            raise TemplateValidationError(
                f"'{key}' must be a positive integer"
            )