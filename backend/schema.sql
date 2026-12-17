CREATE DATABASE IF NOT EXISTS ai_tools_directory;
USE ai_tools_directory;

CREATE TABLE IF NOT EXISTS ai_tools (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255) NOT NULL,
  tool_url VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO ai_tools (name, description, tool_url, category, featured) VALUES
("ChatGPT", "AI chatbot for writing, brainstorming, and coding help.", "https://chat.openai.com", "chatbot", 1),
("Canva AI", "Design and presentation assistant.", "https://www.canva.com", "design", 1),
("Midjourney", "Image generation from text prompts.", "https://www.midjourney.com", "image", 0),
("GitHub Copilot", "AI coding assistant integrated with editors.", "https://github.com/features/copilot", "coding", 1),
("Perplexity", "AI-powered search and research assistant.", "https://www.perplexity.ai", "research", 1),
("Notion AI", "AI assistant for notes, docs, and productivity.", "https://www.notion.so/product/ai", "productivity", 0)
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  tool_url = VALUES(tool_url),
  category = VALUES(category),
  featured = VALUES(featured);
