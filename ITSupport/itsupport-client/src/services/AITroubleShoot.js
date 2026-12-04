//Code from https://www.educative.io/answers/build-an-ai-chatbot-with-react-and-openai-part-1
//and https://www.educative.io/answers/build-an-ai-chatbot-with-react-and-openai-part-2
import React, { useState } from "react";

const API_KEY = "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"; // Make sure to protect this in production code

// Setting up context using system role
const systemMessage = {
  role: "system",
  content: "IT support for people who need help on computers and technology and may ask you first before going to a person",
};

function App() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      message: "Hello! What do you need help with today?",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");

  const handleSend = async () => {
    if (inputMessage.trim() === "") return;

    const newMessage = {
      message: inputMessage.trim(),
    };
    setInputMessage("");

    await chatBotCommunication(newMessage);
  };

  async function chatBotCommunication(newMessage) {

    const headerParameters = {
      Authorization: "Bearer " + API_KEY,
      "Content-Type": "application/json",
    };

    const bodyParameters = {
      model: "gpt-6-luna",
      messages: [
        systemMessage, // The system message DEFINES the logic of our CyberBot
        { role: 'user', content: newMessage.message }, // The messages from our chat with CyberBot
      ],
    };

    const requestOptions = {
      method: "POST",
      headers: headerParameters,
      body: JSON.stringify(bodyParameters),
    };

    const endpointUrl = new URL("https://api.openai.com/v1/chat/completions");
    try {
    const response = await fetch(endpointUrl, requestOptions);
    if (!response.ok) {
      const errorData = await response.json();
      if (errorData && errorData.error) {
        const { code, message, param, type } = errorData.error;
        throw new Error(`Error Code: ${code}, Message: ${message}, Param: ${param}, Type: ${type}`);
      } else {
        throw new Error('Unknown error');
      }
    }
    const responseData = await response.json();
    console.log("Query: ", newMessage.message);
    console.log("Response: ", responseData);
    setMessages([
      { role: 'user', message: newMessage.message },
      { role: 'assistant', message: responseData.choices[0].message.content },
    ]);
  } catch (error) {
    console.error("Error:", error.message);
    setMessages([
      ...messages,
      { role: 'assistant', message: "Sorry, I encountered an error. Please try again." },
    ]);
  }
}
}