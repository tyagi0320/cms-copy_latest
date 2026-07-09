from enum import Enum

class UserRole(str, Enum):
    ADMIN = "admin"
    AUTHOR = "author"

class ViolationTypeEnum(str, Enum):
    NONE = "NONE"
    ADULT_CONTENT = "ADULT_CONTENT"
    ABUSIVE_LANGUAGE = "ABUSIVE_LANGUAGE"
    SPAM = "SPAM"
    MULTIPLE_VIOLATIONS = "MULTIPLE_VIOLATIONS"
    HATE_SPEECH = "HATE_SPEECH"
    OTHER = "OTHER"

class ReportStatusEnum(str, Enum):
    PENDING = "PENDING"
    RESOLVED = "RESOLVED"
    DISMISSED = "DISMISSED"
