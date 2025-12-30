/**
 * 清除一个对象中那些属性为空值的属性
 * 0 算有效值
 * @param {Object} obj  待处理的对象
 * **/
export const clearEmptyField = <T>(obj: T): T => {
	const temp: any = { ...obj };
	for (const key in temp) {
		if (Object.prototype.hasOwnProperty.call(temp, key)) {
			const value = temp[key];
			if (value === null || value === undefined || value === '') {
				delete temp[key];
			}
		}
	}
	return temp as T;
};
