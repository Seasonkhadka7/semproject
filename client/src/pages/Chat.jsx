import { useEffect, useRef, useState } from "react";

const Chat = ({ setOpenedChatTab, socket, chat, setChat }) => {
  const [message, setMessage] = useState("");
  const chatEndRef = useRef(null);

  useEffect(() => {
    // Scroll to the bottom when chat is updated
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() !== "") {
      // Immediately add the message to local chat so it appears right away
      const timestamp = Date.now();
      const chatMessage = { message, name: "You", timestamp };
      setChat((prevChats) => [...prevChats, chatMessage]);
      socket.emit("message", { message, timestamp });
      setMessage("");
    }
  };

  return (
    <div className="fixed top-0 right-0 h-full text-white bg-gray-800" style={{ width: "400px", left: "0%" }}>
      <button
        type="button"
        onClick={() => setOpenedChatTab(false)}
        className="btn btn-light w-full mt-5 bg-white text-black py-2 rounded"
      >
        Close
      </button>
      <div
        className="w-full mt-5 p-2 border border-white rounded-lg"
        style={{ height: "70%", overflowY: "auto" }}
      >
        {chat.map((msg, index) => (
          <div
            key={index}
            className={`my-2 py-2 px-4 rounded-lg ${msg.name === "You" ? "bg-emerald-600 text-right text-white" : "bg-gray-600 text-left text-white"}`}
            style={{ display: "flex", justifyContent: msg.name === "You" ? "flex-end" : "flex-start" }}
          >
            {msg.name !== "You" && <span className="font-bold mr-2">{msg.name}:</span>}
            <span>{msg.message}</span>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="w-full mt-4 flex rounded-lg">
        <input
          type="text"
          placeholder="Enter message"
          className="h-full border-0 rounded-l-lg py-2 px-4 flex-grow bg-gray-700 text-white"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-r-lg px-4 transition">
          Send
        </button>
      </form>
    </div>
  );
};

export default Chat;