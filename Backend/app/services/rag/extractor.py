def extract_text_from_blocks(content) -> str:
    """
    Generic recursive extractor for ANY nested CMS structure
    """

    text_parts = []

    def traverse(node):
        if isinstance(node, dict):
            #  capture text-like fields
            for key in ["text", "content", "title", "description", "caption", "alt"]:
                if key in node and isinstance(node[key], str):
                    text_parts.append(node[key])

            #  continue recursion
            for value in node.values():
                traverse(value)

        elif isinstance(node, list):
            for item in node:
                traverse(item)

    traverse(content)

    return "\n".join(text_parts)