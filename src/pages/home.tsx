import type { FC } from "react"

interface HomeProps {
  some?: string
}

const Home: FC<HomeProps> = ({ some }) => {
  return <div className="text-violet-800">Home Page props {some}</div>
}

export default Home
