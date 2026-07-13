from app.documents import (
    ai_addendum,
    baa,
    csa,
    design_partner_agreement,
    dpa,
    mutual_nda,
    partnership_agreement,
    pilot_agreement,
    psa,
    sla,
    software_license_agreement,
)
from app.documents.base import DocumentDefinition

DOCUMENT_REGISTRY: dict[str, DocumentDefinition] = {
    definition.id: definition
    for definition in [
        mutual_nda.DEFINITION,
        csa.DEFINITION,
        design_partner_agreement.DEFINITION,
        sla.DEFINITION,
        psa.DEFINITION,
        dpa.DEFINITION,
        software_license_agreement.DEFINITION,
        partnership_agreement.DEFINITION,
        pilot_agreement.DEFINITION,
        baa.DEFINITION,
        ai_addendum.DEFINITION,
    ]
}


def get_definition(document_id: str) -> DocumentDefinition | None:
    return DOCUMENT_REGISTRY.get(document_id)
