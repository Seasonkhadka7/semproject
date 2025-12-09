import React, { useRef, useState } from "react";
import Chat from "./Chat";
const Sidebar = ({ users, user, socket, chat, setChat }) => {
  const sideBarRef = useRef(null);
  const [openedUserTab, setOpenedUserTab] = useState(false);
  const [openedChatTab, setOpenedChatTab] = useState(false);
  const openSideBar = () => {
    sideBarRef.current.style.left = "0";
  };

  const closeSideBar = () => {
    sideBarRef.current.style.left = "-100%";
  };

  return (
    <>
   <div className="flex gap-4 absolute top-5 left-5">
   <button
  className=" bg-gray-800 text-white text-sm rounded-lg px-4 py-2 shadow-md hover:bg-gray-700 transition duration-300"
  onClick={openSideBar}
>
  Users
</button>

      <button
        type="button"
        className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg h-10 w-24 transition"
        onClick={() => setOpenedChatTab(true)}
      >
        Chats
      </button>
   </div>
      {openedUserTab && (
        <div
          className="position-fixed top-0 h-100 text-white bg-dark"
          style={{ width: "250px", left: "0%" }}
        >
          <button
            type="button"
            onClick={() => setOpenedUserTab(false)}
            className="btn btn-light btn-block w-100 mt-5"
          >
            Close
          </button>
          <div className="w-100 mt-5 pt-5">
            {users.map((usr, index) => (
              <p key={index * 999} className="my-2 text-center w-100 ">
                {usr.name} {user && user.userId === usr.userId && "(You)"}
              </p>
            ))}
          </div>
        </div>
      )}
      {openedChatTab && (
        <Chat setOpenedChatTab={setOpenedChatTab} socket={socket} chat={chat} setChat={setChat} />
      )}
      <div
        ref={sideBarRef}
        className="fixed pt-2 h-full bg-gray-900 transition-all duration-300 ease-linear"
        style={{
          width: "150px",
          left: "-100%",
          zIndex: 9999,
        }}
      >
        <button
          className="w-full bg-gray-100 text-gray-900 p-2"
          onClick={closeSideBar}
        >
          Close
        </button>
        <div className="w-full mt-5">
          {users.map((usr, index) => (
            <p key={index} className="text-white text-center py-2">
              {usr.username}
              {usr.id === socket.id && " - (You)"}
            </p>
          ))}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
