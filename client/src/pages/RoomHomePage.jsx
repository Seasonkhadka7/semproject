import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"; // Ensure you import the toast styles
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import ClientRoom from "./ClientRoom";
import JoinCreateRoom from "./JoinCreateRoom";
import Room from "./Room";
import Sidebar from "./SideBar";

const server = "http://localhost:5002";
const connectionOptions = {
  "force new connection": true,
  reconnectionAttempts: "Infinity",
  timeout: 10000,
  transports: ["websocket", 'polling'],
};

const socket = io(server, connectionOptions);

const RoomHomePage = () => {
  const navigate = useNavigate();
  const [userNo, setUserNo] = useState(0);
  const [roomJoined, setRoomJoined] = useState(false);
  const [user, setUser] = useState({});
  const [users, setUsers] = useState([]);
  const [chat, setChat] = useState([]);
  const [elements, setElements] = useState([]);

  const uuid = () => {
    const S4 = () => {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    };
    return S4() + S4() + "-" + S4() + "-" + S4() + "-" + S4() + "-" + S4() + S4() + S4();
  };

  // Set up socket listeners BEFORE room join
  useEffect(() => {
    // Listen for users in room
    socket.on("users", (data) => {
      console.log("Received users:", data);
      setUsers(data);
      setUserNo(data.length);
    });

    // Listen for chat history when joining
    socket.on("loadChat", (chatHistory) => {
      console.log("Received chat history:", chatHistory);
      if (chatHistory && chatHistory.length > 0) {
        setChat(chatHistory);
      }
    });

    // Listen for canvas history when joining
    socket.on("loadCanvas", (canvasHistory) => {
      console.log("Received canvas history:", canvasHistory);
      if (canvasHistory && canvasHistory.length > 0) {
        setElements(canvasHistory);
      }
    });

    // Listen for new messages
    socket.on("messageResponse", (data) => {
      console.log("Received message:", data);
      setChat((prevChats) => {
        // Check if message already exists to avoid duplicates
        const messageExists = prevChats.some(
          (msg) => msg.message === data.message && msg.name === data.name && msg.timestamp === data.timestamp
        );
        if (messageExists) {
          return prevChats;
        }
        return [...prevChats, data];
      });
    });

    // Listen for drawing updates
    socket.on("canvasImage", (receivedElements) => {
      console.log("Received drawing update:", receivedElements);
      // If receivedElements is an array, it's the new elements format
      if (Array.isArray(receivedElements)) {
        setElements(receivedElements);
      } else if (receivedElements) {
        // Received a single element — append it
        setElements((prev) => {
          // Avoid duplicate appends based on element id
          if (receivedElements.id && prev.some((el) => el.id === receivedElements.id)) {
            return prev;
          }
          return [...prev, receivedElements];
        });
      }
    });

    // Listen for messages
    socket.on("message", (data) => {
      console.log("Received system message:", data);
    });

    return () => {
      socket.off("users");
      socket.off("loadChat");
      socket.off("loadCanvas");
      socket.off("messageResponse");
      socket.off("canvasImage");
      socket.off("message");
    };
  }, []);

  useEffect(() => {
    if (roomJoined) {
      console.log("Emitting user-joined with user:", user);
      socket.emit("user-joined", user);
    }
  }, [roomJoined]);

  const handleLogout = () => {
    setRoomJoined(false);
    setUser({});
    setUsers([]);
    socket.disconnect();
    // Reconnect socket for next session
    socket.connect();
    // Navigate to login page
    navigate('/login');
  };

  return (
    <div className="home min-h-screen bg-gray-100 flex flex-col items-center justify-center">
      <ToastContainer />
      {roomJoined ? (
        <div className="flex flex-col w-full md:w-3/4 lg:w-2/3">
          <div className="flex justify-between items-center p-4 bg-white rounded shadow-md mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Room: {user.roomId}</h2>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded font-semibold transition"
            >
              Logout
            </button>
          </div>
          <Sidebar users={users} user={user} socket={socket} chat={chat} setChat={setChat} />
          {user.presenter ? (
            <Room
              userNo={userNo}
              user={user}
              socket={socket}
              setUsers={setUsers}
              setUserNo={setUserNo}
              elements={elements}
              setElements={setElements}
            />
          ) : (
            <ClientRoom
              userNo={userNo}
              user={user}
              socket={socket}
              setUsers={setUsers}
              setUserNo={setUserNo}
            />
          )}
        </div>
      ) : (
        <JoinCreateRoom
          uuid={uuid}
          setRoomJoined={setRoomJoined}
          setUser={setUser}
        />
      )}
    </div>
  );
};

export default RoomHomePage; 

