"""RAG (Retrieval Augmented Generation) engine service."""
import logging
from typing import List, Optional

logger = logging.getLogger(__name__)

_vectorstore = None

def _get_vectorstore():
    global _vectorstore
    if _vectorstore is None:
        try:
            from langchain.vectorstores import FAISS
            from langchain.embeddings import OpenAIEmbeddings
            from app.config import settings
            
            embeddings = OpenAIEmbeddings(openai_api_key=settings.OPENAI_API_KEY)
            _vectorstore = FAISS.load_local("vectorstore", embeddings, allow_dangerous_deserialization=True)
            logger.info("Vectorstore loaded successfully")
        except Exception as e:
            logger.warning(f"Vectorstore not initialized: {str(e)}")
            _vectorstore = None
    return _vectorstore

def search_policies(query: str, k: int = 3) -> List[str]:
    """Search policies using RAG.
    
    Args:
        query: The search query
        k: Number of results to return
        
    Returns:
        List of matching policy documents
    """
    vectorstore = _get_vectorstore()
    
    if vectorstore is None:
        return ["Vectorstore not initialized. Please create vectorstore for RAG functionality."]
    
    try:
        docs = vectorstore.similarity_search(query, k=k)
        results = [d.page_content for d in docs]
        logger.info(f"RAG search completed: query={query[:50]}..., results={len(results)}")
        return results
    except Exception as e:
        logger.error(f"Error in RAG search: {str(e)}")
        return [f"Error performing search: {str(e)}"]
