import React from "react";
import useOnlineStatus from "../hooks/useOnlineStatus";
import Container from "./Container";

interface CalculoPesadoProps {
  number: number;
}

const CalculoPesado = ({ number }: CalculoPesadoProps) => {
  function fibonacci(number: number): number {
    if (number <= 0) return 0;
    if (number === 1) return 1;

    let previous2 = 0;
    let previous1 = 1;

    for (let index = 2; index <= number; index++) {
      const current = previous1 + previous2;
      previous2 = previous1;
      previous1 = current;
    }

    return previous1;
  }

  const value = React.useMemo(() => fibonacci(number), [number]);

  const { status } = useOnlineStatus();

  return (
    <Container>
      <p>Cálculo pesado (fibonacci): {value}</p>
      <p>Status usuário: {status ? "Online" : "Offline"}</p>
    </Container>
  );
};

export default CalculoPesado;
