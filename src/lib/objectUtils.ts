export function deepGet(obj: any, path: (string | number)[]) {
  return path.reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
}

export function deepSet(obj: any, path: (string | number)[], value: any): any {
  if (path.length === 0) return value;
  const [head, ...rest] = path;
  
  if (Array.isArray(obj)) {
    const newArr = [...obj];
    newArr[head as number] = deepSet(newArr[head as number], rest, value);
    return newArr;
  } else {
    const newObj = { ...obj };
    newObj[head as string] = deepSet(newObj[head as string] || (typeof rest[0] === 'number' ? [] : {}), rest, value);
    return newObj;
  }
}

export function deepDelete(obj: any, path: (string | number)[]): any {
  if (path.length === 0) return undefined;
  if (path.length === 1) {
    if (Array.isArray(obj)) {
      const newArr = [...obj];
      newArr.splice(path[0] as number, 1);
      return newArr;
    } else {
      const newObj = { ...obj };
      delete newObj[path[0] as string];
      return newObj;
    }
  }
  
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const newArr = [...obj];
    newArr[head as number] = deepDelete(newArr[head as number], rest);
    return newArr;
  } else {
    const newObj = { ...obj };
    newObj[head as string] = deepDelete(newObj[head as string], rest);
    return newObj;
  }
}
