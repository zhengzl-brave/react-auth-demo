import React from "react";

interface Props {
	title: React.ReactNode
	children: React.ReactNode
}
const CardWrap: React.FC<Props> = ({ title, children }) => {
	return (
		<div className="border-solid border-[1px] border-[#f0f0f0] h-full flex flex-col">
			<div className="h-12 border-b border-solid border-[#f0f0f0] flex items-center px-2">
				{ title }
			</div>
			<div className="flex-1 min-h-0 p-2">
				{ children }
			</div>
		</div>
	)
}

export default CardWrap
