
// export default Canvas;
import React, { useEffect, useLayoutEffect, useState } from "react";
import rough from "roughjs/bundled/rough.esm";

const generator = rough.generator();

// NOTE:
// Auto-conversion of freehand pencil paths to shapes caused confusing behaviour
// for joined users; remove auto-detection (isStraightLine / isCircle) and
// keep pencil paths as raw point arrays. This avoids accidental conversions
// and ensures the same element object is broadcast to all participants.

const Canvas = ({
  canvasRef,
  ctx,
  color,
  setElements,
  elements,
  tool,
  socket,
  setTextPosition,
}) => {
  const [isDrawing, setIsDrawing] = useState(false);
  

  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.height = window.innerHeight * 2;
    canvas.width = window.innerWidth * 2;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    const context = canvas.getContext("2d");
    
    context.scale(2, 2);
    context.lineCap = "round";
    context.strokeStyle = color;
    context.lineWidth = 5;
    ctx.current = context;
  }, [canvasRef, ctx]);

  useEffect(() => {
    if (ctx.current) {
      ctx.current.strokeStyle = color;
    }
  }, [color, ctx]);

  const handleMouseDown = (e) => {
    const { offsetX, offsetY } = e.nativeEvent;

    if (tool === "text") {
      setTextPosition({ x: offsetX, y: offsetY });
    } else {
      if (tool === "pencil") {
        setElements((prevElements) => [
          ...prevElements,
          {
            offsetX,
            offsetY,
            path: [[offsetX, offsetY]],
            stroke: color,
            id: Date.now() + "-" + Math.random().toString(36).slice(2, 9),
            element: tool,
          },
        ]);
      } else {
        setElements((prevElements) => [
          ...prevElements,
          { offsetX, offsetY, stroke: color, element: tool, id: Date.now() + "-" + Math.random().toString(36).slice(2, 9) },
        ]);
      }
      setIsDrawing(true);
    }
  };

  useLayoutEffect(() => {
    const roughCanvas = rough.canvas(canvasRef.current);
    
    if (ctx.current) {
      ctx.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  
    elements.forEach((ele) => {
      if (ele.element === "rect") {
        roughCanvas.draw(
          generator.rectangle(ele.offsetX, ele.offsetY, ele.width, ele.height, {
            stroke: ele.stroke,
            roughness: 0,
            strokeWidth: 5,
          })
        );
      } else if (ele.element === "line") {
        roughCanvas.draw(
          generator.line(ele.offsetX, ele.offsetY, ele.width, ele.height, {
            stroke: ele.stroke,
            roughness: 0,
            strokeWidth: 5,
          })
        );
      } else if (ele.element === "pencil") {
        roughCanvas.linearPath(ele.path, {
          stroke: ele.stroke,
          roughness: 0,
          strokeWidth: 5,
        });
      } else if (ele.element === "circle") {
        const { center, radius } = ele;
        roughCanvas.draw(
          generator.circle(center[0], center[1], radius * 2, {
            stroke: ele.stroke,
            roughness: 0,
            strokeWidth: 5,
          })
        );
      } else if (ele.element === "text") {
        ctx.current.fillStyle = ele.stroke;
        ctx.current.font = "16px Arial";
        ctx.current.fillText(ele.text, ele.offsetX, ele.offsetY);
      }
    });
  
    // Do not emit full canvas state on every render - emission is handled
    // on mouse up for the finalized element to avoid excessive network updates
  }, [elements, ctx, canvasRef, socket]);
  

  const handleMouseMove = (e) => {
    if (!isDrawing) return;

    const { offsetX, offsetY } = e.nativeEvent;

    if (tool === "rect") {
      setElements((prevElements) =>
        prevElements.map((ele, index) =>
          index === prevElements.length - 1
            ? {
                offsetX: ele.offsetX,
                offsetY: ele.offsetY,
                width: offsetX - ele.offsetX,
                height: offsetY - ele.offsetY,
                stroke: ele.stroke,
                element: ele.element,
              }
            : ele
        )
      );
    } else if (tool === "line") {
      setElements((prevElements) =>
        prevElements.map((ele, index) =>
          index === prevElements.length - 1
            ? {
                offsetX: ele.offsetX,
                offsetY: ele.offsetY,
                width: offsetX,
                height: offsetY,
                stroke: ele.stroke,
                element: ele.element,
              }
            : ele
        )
      );
    } else if (tool === "pencil") {
      // Throttle/limit points to avoid zigzagging and excessive updates
      setElements((prevElements) => {
        const last = prevElements[prevElements.length - 1];
        if (!last) return prevElements;
        const lastPoint = last.path[last.path.length - 1];
        const dx = Math.abs(lastPoint[0] - offsetX);
        const dy = Math.abs(lastPoint[1] - offsetY);
        const dist = Math.sqrt(dx * dx + dy * dy);
        // only add if movement > 2px
        if (dist < 2) return prevElements;
        return prevElements.map((ele, index) =>
          index === prevElements.length - 1
            ? {
                offsetX: ele.offsetX,
                offsetY: ele.offsetY,
                path: [...ele.path, [offsetX, offsetY]],
                stroke: ele.stroke,
                element: ele.element,
                id: ele.id,
              }
            : ele
        );
      });
    }
  };

  const handleMouseUp = () => {
    if (tool === "pencil") {
      const lastElement = elements[elements.length - 1];
  
      // Keep pencil elements as raw paths - shape conversion removed.
    }
  
    setIsDrawing(false);

    // Emit the finalized element to other users
    // (Don't emit intermediate drawing to avoid zigzagging on remote clients)
    const lastEle = elements[elements.length - 1];
    if (socket && lastEle) {
      console.log("Emitting drawing element:", lastEle);
      socket.emit("drawing", lastEle);
    }
  };

  return (
    <div
      className="w-[80vw] md:w-[80vw] border border-black mx-auto mt-3 overflow-hidden"
      style={{ height: "500px" }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <canvas ref={canvasRef} className="border" />
    </div>
  );
};

export default Canvas;

