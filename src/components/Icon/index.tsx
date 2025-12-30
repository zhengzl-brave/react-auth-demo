import React from "react";
import { createFromIconfontCN } from "@ant-design/icons";

const IconFont = createFromIconfontCN({
	scriptUrl: "//at.alicdn.com/t/font_1688075_vwak21i2wxj.js",
})

interface IconProps {
	type: string;
}

const Icon: React.FC<IconProps> = ({ type }) => {
	return <IconFont type={type} />;
};

export default Icon;
