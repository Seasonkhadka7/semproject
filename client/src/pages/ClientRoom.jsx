import React, { useEffect, useRef } from "react";
import { toast } from "react-toastify";

const ClientRoom = ({ userNo, socket, setUsers, setUserNo }) => {
  const imgRef = useRef(null);

  useEffect(() => {
    socket.on("message", (data) => {
      toast.info(data.message);
    });
  }, []);

  useEffect(() => {
    socket.on("users", (data) => {
      setUsers(data);
      setUserNo(data.length);
    });
  }, []);

  useEffect(() => {
    socket.on("canvasImage", (data) => {
      imgRef.current.src = data;
    });
  }, []);

  return (
    <div className="w-[80vw]">
      <div className="pb-2">
        <h1 className="text-4xl font-bold pt-4 pb-3 text-center">
          React Drawing App - users online: {userNo}
        </h1>
      </div>
      <div className="mt-5 flex justify-center w-full">
        <div
          className="border border-black overflow-hidden  h-[500px] w-full mt-3"
        >
          <img className="w-full h-full" ref={imgRef} src="" alt="canvas" />
        </div>
      </div>
    </div>
  );
};

export default ClientRoom;
