# AI Engineering Skills

Skills for retrieval, agents, tools, evaluation, and model changes.

| Skill | Command | Purpose |
| --- | --- | --- |
| **analyze-agent-traces** | `/analyze-agent-traces` | Reads agent trace files, finds cost and failure patterns, and recommends targeted fixes. |
| **build-langgraph-agents** | `/build-langgraph-agents` | Builds durable stateful agent graphs with checkpoints, conditional routing, and human-in-the-loop interrupts. |
| **build-rag-pipeline** | `/build-rag-pipeline` | Designs retrieval augmented generation pipelines across chunking, embedding, hybrid retrieval, rerank, and generation stages with isolated evaluation. |
| **choose-vector-database** | `/choose-vector-database` | Selects the correct vector database across pgvector, Qdrant, Weaviate, Pinecone, and Milvus using scale, filtering, and hybrid search requirements. |
| **compare-chunking-strategies** | `/compare-chunking-strategies` | Compares chunking strategies with retrieval and cost metrics to select the cheapest method that meets quality targets. |
| **connect-data-with-llamaindex** | `/connect-data-with-llamaindex` | Connects agents to enterprise data with connectors, indexes, query engines, and event-driven retrieval workflows. |
| **context-window-guide** | `/context-window-guide` | Selects, budgets, compacts, and routes context into agent windows so long runs stay grounded without token bloat. |
| **design-agent-tools** | `/design-agent-tools` | Design and test the tools a model calls, including MCP servers, so it picks the right one, uses it correctly, and recovers from errors. |
| **detect-embedding-drift** | `/detect-embedding-drift` | Detects embedding distribution and retrieval quality drift with re-index triggers and rollback notes. |
| **evaluate-rag-with-promptfoo** | `/evaluate-rag-with-promptfoo` | Evaluates RAG retrieval and generation separately with factuality, grounding, recall, and relevance metrics to block regressions. |
| **lora-fine-tuning-guide** | `/lora-fine-tuning-guide` | Guides LoRA fine-tuning decisions with data curation, training bounds, and eval-gated promotion. |
| **migrate-llm-model** | `/migrate-llm-model` | Move an application to a different language model with a baseline, a comparison, a staged rollout, and a way back. |
| **share-agent-memory** | `/share-agent-memory` | Cross-agent context sharing, inspectable handoff contracts, and portable memory persistence across multiple AI harnesses with scoped vaults and fail-closed isolation. |
| **structured-output-guide** | `/structured-output-guide` | Enforces JSON schema contracts, function calling discipline, and guardrails so agents emit parseable outputs and safe tool calls. |
| **trace-agent-runs** | `/trace-agent-runs` | Traces agent turns, tool calls, token spend, and failures into per-developer dashboards with privacy-safe capture policy. |
| **tune-search-reranking** | `/tune-search-reranking` | Tunes hybrid fusion and rerank stages so retrieved context maximizes answer utility instead of topical similarity alone. |
