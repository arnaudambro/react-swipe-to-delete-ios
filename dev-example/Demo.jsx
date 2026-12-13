import React, { useState } from "react";
import SwipeToDelete from "../src";

const color = () => Math.ceil(Math.random() * 250);

const makeItems = () =>
  Array.from({ length: 14 }, (_, index) => ({
    content: `Item ${index + 1}`,
    color: `rgba(${color()}, ${color()}, ${color()}, 1)`,
  }));

const Demo = () => {
  const [items, setItems] = useState(makeItems);
  const [rtl, setRtl] = useState(false);

  return (
    <div dir={rtl ? "rtl" : "ltr"}>
      <label className="toggle">
        <input type="checkbox" checked={rtl} onChange={(e) => setRtl(e.target.checked)} /> RTL
      </label>
      {items.map((item) => (
        <SwipeToDelete
          key={item.content}
          height={50}
          rtl={rtl}
          onDelete={() => setItems((items) => items.filter((i) => i.content !== item.content))}>
          <span className="item">
            <div className="dot" style={{ backgroundColor: item.color }} />
            <span>{item.content}</span>
          </span>
        </SwipeToDelete>
      ))}
    </div>
  );
};

export default Demo;
