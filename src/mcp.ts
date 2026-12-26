import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import { z } from "zod/v3";
import { decrypt, encrypt } from "./service.ts";

export const server = new McpServer({
  name: "@gustavo/ciphersuite-mcp",
  version: "0.0.1",
});

server.registerTool(
  'encrypt_message',
  {
    description: 'Encrypts a message using a provided key',
    inputSchema: {
      message: z.string().describe("The message to encrypt"),
      encryptionKey: z.string().describe("Any passphrase to use the encryption - the server deires a strong key to encrypt the message"),
    },
    outputSchema: {
      encryptedMessage: z.string().describe("The encrypted message (format: iv:ciphertext)"),
    },
  },
  async ({ message, encryptionKey }) => {

    try {
      const encryptedMessage = encrypt(message, encryptionKey);
      return {
        content: [{
          type: 'text',
          text: encryptedMessage
        }],
        structuredContent: {
          encryptedMessage
        }
      }

    } catch (error) {
      return {
        isError: true,
        content: [{
          type: 'text',
          text: `Error encrypting message: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }]
      }
    }

  }

)

server.registerTool(
  'decrypt_message',
  {
    description: 'Decrypts a message using a provided key',
    inputSchema: {
      encryptedMessage: z.string().describe("The encrypted message to decrypt (format: iv:ciphertext)"),
      encryptionKey: z.string().describe("The key to use for decryption"),
    },
    outputSchema: {
      decryptedMessage: z.string().describe("The decrypted message"),
    },
  },
  async ({ encryptedMessage, encryptionKey }) => {
    try {
      const decryptedMessage = decrypt(encryptedMessage, encryptionKey);
      return {
        content: [{
          type: 'text',
          text: decryptedMessage
        }],
        structuredContent: {
          decryptedMessage
        }
      }
    } catch (error) {
      return {
        isError: true,
        content: [{
          type: 'text',
          text: `Error decrypting message: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }]
      }
    }
  }
)

server.registerResource(
  'encryption://info',
  'encryption://info',
  {
    description: 'Describes the encryption algorithms, key requirements used by this MCP and output format for the encrypted messages',
  },
  () => ({
    contents: [{
      uri: 'encryption://info',
      mineType: "text/plain",
      text: `This MCP uses AES-256-CBC for encryption and decryption. The encryption key must be a strong passphrase. The encrypted message format is iv:ciphertext, where iv is the initialization vector and ciphertext is the encrypted data.`.trim()
    },
    ]
  })
)

server.registerPrompt(
  "encrypt_message_prompt",
  {
    description: "Prompt to encrypt a message using a provided key",
    argsSchema: {
      message: z.string().describe("The message to encrypt"),
      encryptionKey: z.string().describe("Any passphrase to use the encryption - the server deires a strong key to encrypt the message"),
    },
  },
  ({ message, encryptionKey }) => ({
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Please encrypt the following message using the encrypt_message tool. \nMessage: "${message}"\n Encryption Key: "${encryptionKey}".`
        }
      }
    ]
  })
)