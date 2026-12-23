import React from "react";
import Container from "./Container";

interface UserInfoProps {
  name: string;
  age: number;
  job: string;
}

const UserInfo = ({ name, age, job }: UserInfoProps) => {
  React.useEffect(() => {
    document.title = name;
  }, [name]);

  return (
    <Container>
      <h1>Informações usuário:</h1>
      <p>Nome: {name}</p>
      <p>Idade: {age}</p>
      <p>Profissão: {job}</p>
    </Container>
  );
};

export default UserInfo;
