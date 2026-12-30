---
sidebar_position: 2
---

# Models Intro 

Leading large language model providers on the market include **[OpenAI](https://openai.com/)**, **[Anthropic](https://www.anthropic.com/)**, **[Google](https://gemini.google.com/)**, **[Meta](https://www.llama.com/)**, **[Microsoft](https://www.microsoft.com/en-us/ai/microsoft-365-copilot)**, **[Mistral](https://mistral.ai/)**, and **[Alibaba](https://www.alibabacloud.com/)**. Each offers AI solutions with unique strengths tailored to various application needs.

### Recommended Models
- **Knowledge Queries, Content Generation, Daily Assistance**: **OpenAI {{name:gpt}}**, Model ID: `{{model:gpt}}`.
- **Programming and Development**: **Anthropic {{name:claude-sonnet}}**, Model IDs: `{{model:claude-sonnet}}`, `{{model:claude-haiku}}`.
- **Translation (Web Content, Subtitles, Research Papers)**: **Google {{name:gemini-flash}}**, Model IDs: `{{model:gemini-flash}}`, `{{model:gpt-mini}}`.

### Model Naming Rules

Models are typically named with the following structure:

- **Model Name**: Corresponds to the developer or provider, such as `GPT*` (**OpenAI**), `Claude` (**Anthropic**), `Gemini` (**Google**), `Llama*` (**Meta**), etc.
- **Version Number**: Larger version numbers indicate significant improvements in capabilities, such as enhanced reasoning abilities. Within one family, a higher version number is usually a newer and more capable release.
- **Sub-Version**: Sub-versions exhibit minor performance differences compared to main versions. Naming conventions vary, e.g., `{{model:gpt-mini}}`. For **Gemini**, terms like **mini, flash** denote fewer parameters and lower costs. Context lengths like **32k, 128k, 4096** indicate the maximum token length the model supports.

### **OpenAI**
- **Use Cases**: OpenAI models are widely used in **chatbots, content generation, and personal assistants**.
- **Recommended Models**: `{{model:gpt}}`, `{{model:gpt-mini}}`.

### **Anthropic**
- **Use Cases**: **Claude** excels as a **programming assistant**, leveraging Retrieval Augmented Generation (RAG) to understand codebases and provide solutions. Paired with tools like Cursor for RAG analysis, it can efficiently analyze entire codebases, solve issues, and improve development workflows.
- **Recommended Models**: `{{model:claude-opus}}`, `{{model:claude-sonnet}}`.

### **Google**
- **Use Cases**: Gemini models offer general-purpose capabilities with competitive pricing. They are ideal for **translating web content and processing large PDFs** (e.g., research papers, patents).
- **Recommended Models**: `{{model:gemini-flash}}`, `{{model:gemini-pro}}`.