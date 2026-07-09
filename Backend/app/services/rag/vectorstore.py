from sentence_transformers import SentenceTransformer  # type: ignore
import faiss  # type: ignore
import numpy as np

model = SentenceTransformer("all-MiniLM-L6-v2")


class VectorStore:
    def __init__(self):
        self.index = None
        self.texts = []

    def build_index(self, chunks):
        embeddings = model.encode(chunks)
        dim = embeddings.shape[1]

        self.index = faiss.IndexFlatL2(dim)
        self.index.add(np.array(embeddings))

        self.texts = chunks

    def search(self, query, k=3, return_scores=False):
        if self.index is None:
            return []
        
        query_vec = model.encode([query])
        distances, indices = self.index.search(query_vec, k)

        results = []

        for i, idx in enumerate(indices[0]):
            results.append((self.texts[idx], distances[0][i]))

        if return_scores:
            return results

        return [r[0] for r in results]