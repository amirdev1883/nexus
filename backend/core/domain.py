from rest_framework import serializers

from .http import locked


def save(model, d, fields, **fixed):
    """Writes only explicitly allowlisted form values."""
    obj = locked(model, d) if d.get("id") else model()
    for name in fields.split():
        if name in d:
            field = model._meta.get_field(name)
            value = d[name]
            if isinstance(value, str):
                value = value.strip()
            if value == "" and field.null:
                value = None
            setattr(obj, field.attname, value)
    for name, value in fixed.items():
        setattr(obj, name, value)
    obj.full_clean()
    obj.save()
    return {"id": obj.id}


def rows(qs, *exclude):
    if isinstance(qs, type):
        qs = qs.objects.all()
    return list(
        qs.values(*(f.attname for f in qs.model._meta.fields if f.name not in exclude))
    )


def require(ok, message):
    if not ok:
        raise serializers.ValidationError({"detail": message})
