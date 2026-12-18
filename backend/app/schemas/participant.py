import base64
import binascii
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator


def _normalize_emails(emails: List[str]) -> List[str]:
    """Lowercase, trim and de-duplicate, keeping the order guests typed them in."""
    out: List[str] = []
    for e in emails:
        e = str(e).strip().lower()
        if e and e not in out:
            out.append(e)
    return out


class ParticipantRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    preferred_name: str = Field(..., min_length=1, max_length=60)
    email: EmailStr
    is_18_plus: bool
    organisation: Optional[str] = Field(default=None, max_length=140)
    preferred_languages: List[str] = Field(..., min_length=1, max_length=10)
    code_of_conduct_accepted: bool
    # The personality test and shared interests are how guests are seated, so both are required
    consent_personality_profiling: bool = True
    consent_share_interests: bool = True
    # Emails of people this guest is coming with; they will be seated at different tables
    companion_emails: List[EmailStr] = Field(default_factory=list, max_length=5)

    @field_validator("companion_emails")
    @classmethod
    def normalize_companions(cls, emails: List[str]) -> List[str]:
        return _normalize_emails(emails)

    @field_validator("is_18_plus")
    @classmethod
    def must_be_18_plus(cls, v: bool) -> bool:
        if not v:
            raise ValueError("Participants must confirm they are at least 18 years old.")
        return v

    @field_validator("code_of_conduct_accepted")
    @classmethod
    def must_accept_coc(cls, v: bool) -> bool:
        if not v:
            raise ValueError("Acknowledgement of the event code of conduct is required.")
        return v

    @field_validator("consent_personality_profiling", "consent_share_interests")
    @classmethod
    def must_agree_to_seating_data(cls, v: bool) -> bool:
        if not v:
            raise ValueError("The personality test and shared interests are required: they decide your table.")
        return v

    @field_validator("preferred_languages")
    @classmethod
    def normalize_languages(cls, langs: List[str]) -> List[str]:
        cleaned = []
        seen = set()
        for lang in langs:
            item = lang.strip()
            if item and item.lower() not in seen:
                cleaned.append(item)
                seen.add(item.lower())
        if not cleaned:
            raise ValueError("Select at least one preferred conversation language.")
        return cleaned


class ParticipantUpdateRequest(BaseModel):
    preferred_name: Optional[str] = Field(default=None, min_length=1, max_length=60)
    organisation: Optional[str] = Field(default=None, max_length=140)
    preferred_languages: Optional[List[str]] = Field(default=None, min_length=1, max_length=10)
    consent_share_interests: Optional[bool] = None
    consent_personality_profiling: Optional[bool] = None
    displayed_archetype: Optional[str] = Field(default=None, max_length=60)
    archetype_hidden: Optional[bool] = None
    # Replaces the whole list; send [] to clear it
    companion_emails: Optional[List[EmailStr]] = Field(default=None, max_length=5)

    @field_validator("companion_emails")
    @classmethod
    def normalize_companions(cls, emails: Optional[List[str]]) -> Optional[List[str]]:
        return None if emails is None else _normalize_emails(emails)

    @field_validator("consent_personality_profiling", "consent_share_interests")
    @classmethod
    def cannot_opt_out(cls, v: Optional[bool]) -> Optional[bool]:
        if v is False:
            raise ValueError("The personality test and shared interests are required: they decide your table.")
        return v


# What the first bytes of each accepted image type look like, so a renamed file is refused.
_SCREENSHOT_SIGNATURES = {
    "image/jpeg": lambda b: b.startswith(b"\xff\xd8\xff"),
    "image/png": lambda b: b.startswith(b"\x89PNG\r\n\x1a\n"),
    "image/webp": lambda b: b.startswith(b"RIFF") and b[8:12] == b"WEBP",
}
MAX_SCREENSHOT_BYTES = 2 * 1024 * 1024


class PaymentScreenshotRequest(BaseModel):
    """A screenshot of the guest's UPI payment, sent as a data URL. The page shrinks it before sending."""

    screenshot: str = Field(max_length=3_000_000)

    @field_validator("screenshot")
    @classmethod
    def must_be_an_image(cls, v: str) -> str:
        header, comma, data = v.partition(",")
        kind = header.removeprefix("data:").removesuffix(";base64")
        if not comma or not header.startswith("data:") or not header.endswith(";base64") or kind not in _SCREENSHOT_SIGNATURES:
            raise ValueError("Upload a JPG, PNG or WebP image.")
        try:
            raw = base64.b64decode(data, validate=True)
        except (binascii.Error, ValueError):
            raise ValueError("That image could not be read. Try another screenshot.")
        if len(raw) > MAX_SCREENSHOT_BYTES:
            raise ValueError("That image is too large. Upload a smaller screenshot.")
        if not _SCREENSHOT_SIGNATURES[kind](raw):
            raise ValueError("Upload a JPG, PNG or WebP image.")
        return v


class ParticipantSummaryResponse(BaseModel):
    id: str
    event_id: str
    participant_code: str
    full_name: str
    preferred_name: str
    email: str
    is_18_plus: bool
    organisation: Optional[str]
    preferred_languages: List[str]
    status: str
    checked_in: bool
    consent_personality_profiling: bool
    consent_share_interests: bool
    consent_contact_sharing: bool
    has_personality_profile: bool
    has_preferences: bool
    has_interests: bool
    selected_interests: List[str] = Field(default_factory=list)
    companion_emails: List[str] = Field(default_factory=list)
    # Personality test, preferences and three interests all saved
    assessment_complete: bool = False
    payment_submitted: bool = False
    created_at: str
