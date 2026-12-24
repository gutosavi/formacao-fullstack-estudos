const Card = ({ children }: { children: React.ReactNode }) => {
  return (
    <article className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md hover:border-gray-300 transition-all">
      {children}
    </article>
  );
};

export default Card;
