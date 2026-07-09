from typing import List, Dict, Any
from app.utils.cms_constants import (
    ALLOWED_BLOCK_TYPES,
    SECTION_TYPE,
)

# Exception
class ContentValidationError(Exception):
    """Custom exception for content validation failures"""
    def __init__(self, message: str):
        super().__init__(message)

# Main Validator
def validate_content(content: List[Dict[str, Any]], template_schema: Dict[str, Any]):
    if not content:
        raise ContentValidationError("Post must contain at least one section before publishing")

    # Template rules
    allowed_blocks = template_schema.get("allowed_blocks", [])
    limits = template_schema.get("limits", {})

    # Safety fallback (in case template is incomplete)
    if not allowed_blocks:
        allowed_blocks = list(ALLOWED_BLOCK_TYPES)

    # Global limit
    max_sections = limits.get("max_sections")
    if max_sections and len(content) > max_sections:
        raise ContentValidationError(f"Max {max_sections} sections allowed")

    for section in content:
        validate_section(section, allowed_blocks, limits)

# Section Validation
def validate_section(
    section: Dict[str, Any],
    allowed_blocks: List[str],
    limits: Dict[str, Any]
):
    if section.get("type") != SECTION_TYPE:  
        raise ContentValidationError(f"Invalid section type, expected '{SECTION_TYPE}'")

    data = section.get("data")

    if not data or "columns" not in data:
        raise ContentValidationError("Every Section must contain at least one column before publishing")

    columns = data["columns"]

    max_columns = limits.get("max_columns_per_section")
    if max_columns and len(columns) > max_columns:
        raise ContentValidationError(
            f"Max {max_columns} columns per section allowed"
        )

    for column in columns:
        validate_column(column, allowed_blocks, limits)

# Column Validation
def validate_column(
    column: Dict[str, Any],
    allowed_blocks: List[str],
    limits: Dict[str, Any]
):
    blocks = column.get("blocks")

    if not isinstance(blocks, list) or not blocks:
        raise ContentValidationError("Every column must contain at least one block before publishing/Cannot Publish empty post")

    max_blocks = limits.get("max_blocks_per_column")
    if max_blocks and len(blocks) > max_blocks:
        raise ContentValidationError(
            f"Max {max_blocks} blocks per column allowed"
        )

    for block in blocks:
        validate_block(block, allowed_blocks)

# Block Validation
def validate_block(block: Dict[str, Any], allowed_blocks: List[str]):
    block_type = block.get("type")
    data = block.get("data")

    # First: check overall allowed set
    if block_type not in ALLOWED_BLOCK_TYPES:
        raise ContentValidationError(f"Invalid block type '{block_type}'")

    # Then: check template rules
    if block_type not in allowed_blocks:
        raise ContentValidationError(f"Block type '{block_type}' not allowed in this template")

    if not isinstance(data, dict):
        raise ContentValidationError("Block data must be a dictionary")

    validate_block_data(block_type, data)

# Block Data Validation
def validate_block_data(block_type: str, data: Dict[str, Any]):
    """
    Basic required fields per block type.
    (Later move this to block_config.py)
    """
    if block_type == "text":
        if "text" not in data or not isinstance(data["text"], str):
            raise ContentValidationError("Text block must contain 'text' string")

    elif block_type == "image":
        if "url" not in data or not isinstance(data["url"], str):
            raise ContentValidationError("Image block must contain 'url' string")

    elif block_type == "video":
        if "url" not in data or not isinstance(data["url"], str):
            raise ContentValidationError("Video block must contain 'url' string")

    else:
        raise ContentValidationError(f"Unsupported block type '{block_type}'")