def verify_sources(documents):
    return [
        doc for doc in documents
        if doc.get("source")
    ]