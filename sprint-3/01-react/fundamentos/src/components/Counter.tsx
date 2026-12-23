import React from "react";

const Counter = () => {
  const [count, setCount] = React.useState(0);

  const handleClick = (): void => {
    if (count >= 3) {
      setCount(0);
    }

    setCount((prev) => prev + 1);
  };

  return (
    <div className="card">
      <h1 style={{ marginBottom: "5px" }}>Counter: {count}</h1>
      <button onClick={handleClick}>Incrementar</button>
      {count >= 3 ? <h1>Você clicou 3 vezes no botão</h1> : null}
    </div>
  );
};

export default Counter;
