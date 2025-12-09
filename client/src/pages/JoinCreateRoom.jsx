import React, { useState, useEffect } from "react";
import { CopyToClipboard } from "react-copy-to-clipboard";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";

const JoinCreateRoom = ({ uuid, setUser, setRoomJoined }) => {
  const authUser = useSelector((state) => state.auth.data);
  const [roomId, setRoomId] = useState(uuid());
  const [name, setName] = useState("");
  const [joinName, setJoinName] = useState("");
  const [joinRoomId, setJoinRoomId] = useState("");

  // Pre-fill name fields from authenticated user's fullName
  useEffect(() => {
    if (authUser?.fullName) {
      setName(authUser.fullName);
      setJoinName(authUser.fullName);
    }
  }, [authUser]);

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!name) return toast.dark("Please enter your name!");

    setUser({
      roomId,
      userId: uuid(),
      userName: name,
      host: true,
      presenter: true,
    });
    setRoomJoined(true);
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!joinName) return toast.dark("Please enter your name!");

    setUser({
      roomId: joinRoomId,
      userId: uuid(),
      userName: joinName,
      host: false,
      presenter: true,
    });
    setRoomJoined(true);
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-5">
      <div className="text-center my-5">
        <h1 className="text-3xl font-bold">Welcome To LiveSketch Whiteboard Sharing App</h1>
      </div>
      <div className="flex flex-col md:flex-row justify-around mt-5 space-y-5 md:space-y-0">
        <div className="w-full md:w-1/2 p-5 border rounded shadow-md">
          <h1 className="text-center text-primary text-xl font-semibold mb-5">
            Create Room
          </h1>
          <form onSubmit={handleCreateSubmit}>
            <div className="my-2">
              <input
                type="text"
                placeholder="Name"
                className="w-full p-2 border rounded outline-none"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="my-2 flex items-center">
              <input
                type="text"
                className="w-full p-2 border rounded-l outline-none"
                value={roomId}
                readOnly={true}
                style={{ boxShadow: "none", fontSize: "0.89rem" }}
              />
              <button
                className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-r ml-1 transition"
                type="button"
                onClick={() => setRoomId(uuid())}
              >
                Generate
              </button>
              <CopyToClipboard
                text={roomId}
                onCopy={() => toast.success("Room Id Copied To Clipboard!")}
              >
                <button
                  className="bg-gray-500 text-white p-2 rounded ml-1"
                  type="button"
                >
                  Copy
                </button>
              </CopyToClipboard>
            </div>
            <div className="mt-5">
              <button type="submit" className="w-full p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded transition">
                Create Room
              </button>
            </div>
          </form>
        </div>
        <div className="w-full md:w-1/2 p-5 border rounded shadow-md">
          <h1 className="text-center text-primary text-xl font-semibold mb-5">
            Join Room
          </h1>
          <form onSubmit={handleJoinSubmit}>
            <div className="my-2">
              <input
                type="text"
                placeholder="Name"
                className="w-full p-2 border rounded outline-none"
                value={joinName}
                onChange={(e) => setJoinName(e.target.value)}
              />
            </div>
            <div className="my-2">
              <input
                type="text"
                className="w-full p-2 border rounded outline-none"
                value={joinRoomId}
                onChange={(e) => setJoinRoomId(e.target.value)}
                placeholder="Room Id"
              />
            </div>
            <div className="mt-5">
              <button type="submit" className="w-full p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded transition">
                Join Room
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JoinCreateRoom;
