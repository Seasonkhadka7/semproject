import { useEffect, useRef, useState } from "react";
import { toast } from 'react-toastify';
import Canvas from "./Canvas";

const Room = ({ userNo, socket, setUsers, setUserNo, elements, setElements }) => {
  const canvasRef = useRef(null);
  const ctx = useRef(null);
  const [color, setColor] = useState("#000000");
  const [history, setHistory] = useState([]);
  const [tool, setTool] = useState("pencil");
  const [textInput, setTextInput] = useState("");
  const [textPosition, setTextPosition] = useState(null);

  useEffect(() => {
    socket.on("message", (data) => {
      toast.info(data.message);
    });
  }, [socket]);

  useEffect(() => {
    socket.on("users", (data) => {
      setUsers(data);
      setUserNo(data.length);
    });
  }, [socket, setUsers, setUserNo]);

  // Listen for canvas updates from server (undo/redo sync)
  useEffect(() => {
    socket.on("updateCanvas", (updatedElements) => {
      setElements(updatedElements);
      // Don't clear history on server updates - only clear on new drawing actions
    });

    return () => {
      socket.off("updateCanvas");
    };
  }, [socket, setElements]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    // Clear elements and emit empty array to server
    const emptyElements = [];
    setElements(emptyElements);
    socket.emit("drawing", emptyElements);
    setHistory([]); // Clear history on canvas clear
    console.log("Canvas cleared and broadcasted");
  };

  const undo = () => {
    if (elements.length === 0) return;

    const lastElement = elements[elements.length - 1];
    
    // Add to local history
    setHistory((prevHistory) => [...prevHistory, lastElement]);
    
    // Update local state immediately
    setElements((prevElements) => prevElements.slice(0, -1));
    
    // Emit undo to server
    socket.emit("undo");
  };

  const redo = () => {
    if (history.length === 0) return;

    const elementToRestore = history[history.length - 1];
    
    // Remove from local history
    setHistory((prevHistory) => prevHistory.slice(0, -1));
    
    // Update local state immediately
    setElements((prevElements) => [...prevElements, elementToRestore]);
    
    // Emit redo to server with the element to restore
    socket.emit("redo", elementToRestore);
  };

  const handleTextInput = (e) => {
    if (textPosition) {
      setTextInput(e.target.value);
    }
  };

  const handleTextSubmit = () => {
    if (textInput && textPosition) {
      const newEle = { 
        id: Math.random().toString(36).slice(2) + Date.now(),
        element: "text", 
        text: textInput, 
        offsetX: textPosition.x, 
        offsetY: textPosition.y, 
        stroke: color 
      };
      setElements((prevElements) => [...prevElements, newEle]);
      // Broadcast this new element so other users see it
      socket.emit("drawing", newEle);
      setTextInput("");
      setTextPosition(null);
      // Clear redo history on new action
      setHistory([]);
    }
  };

  // Save canvas content as an image
  const saveCanvas = () => {
    const canvas = canvasRef.current;
    const dataURL = canvas.toDataURL(); // Generate a base64-encoded image string

    // Create a temporary link element to trigger the download
    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "drawing.png"; // Specify the file name
    link.click();
  };

  return (
    <div className="py-6 w-100">
      <div className="text-center py-4">
        <h1 className="text-4xl font-semibold text-emerald-600">
          React Drawing App - users online: {userNo}
        </h1>
      </div>
      <div className="flex flex-col gap-2 md:flex-row justify-center items-center text-center py-4  md:space-y-0  border-2 w-[80vw]">
        <div className="flex items-center">
          <span className="text-lg font-medium">Color Picker:</span>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="border rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex justify-center space-x-4">
          {["pencil", "line", "rect", "eraser", "text"].map((toolType) => (
            <div key={toolType} className="flex items-center">
              <input
                className="mr-2"
                type="radio"
                name="tools"
                id={toolType}
                value={toolType}
                checked={tool === toolType}
                onChange={(e) => setTool(e.target.value)}
              />
              <label
                htmlFor={toolType}
                className="cursor-pointer text-md font-medium text-gray-700 hover:text-emerald-600"
              >
                {toolType.charAt(0).toUpperCase() + toolType.slice(1)}
              </label>
            </div>
          ))}
        </div>

        {tool === "text" && textPosition && (
          <div className="mx-4">
            <input
              type="text"
              value={textInput}
              onChange={handleTextInput}
              onBlur={handleTextSubmit}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleTextSubmit();
                }
              }}
              className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Type your text"
            />
          </div>
        )}

        <div className="flex flex-wrap justify-center space-x-2">
          <button 
            type="button"
            className="
              bg-emerald-600 hover:bg-emerald-700 
              disabled:bg-red-400 disabled:cursor-not-allowed 
              text-white px-4 py-2 rounded transition
            "
            disabled={elements.length === 0}
            onClick={undo}
          >
            Undo
          </button>

          <button
            type="button"
            className="
              btn 
              bg-emerald-600 hover:bg-emerald-700 
              disabled:bg-red-400 disabled:cursor-not-allowed 
              text-white px-4 py-2 rounded transition
            "
            disabled={history.length < 1}
            onClick={redo}
          >
            Redo
          </button>
          
          <button
            type="button"
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition"
            onClick={clearCanvas}
          >
            Clear Canvas
          </button>
          
          <button
            type="button"
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition"
            onClick={saveCanvas}
          >
            Save Canvas
          </button>
        </div>
      </div>

      <div className="flex justify-center items-center w-[80vw]">
        <Canvas
          canvasRef={canvasRef}
          ctx={ctx}
          color={color}
          setElements={setElements}
          elements={elements}
          socket={socket}
          tool={tool}
          setTextPosition={setTextPosition}
          setHistory={setHistory}
        />
      </div>
    </div>
  );
};

export default Room;