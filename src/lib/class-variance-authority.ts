// Simple implementation of class-variance-authority
export function cva(base: string, config: any) {
  return (props: any = {}) => {
    const { className, ...rest } = props;
    let result = base;
    
    if (config.variants) {
      Object.entries(config.variants).forEach(([key, variant]: [string, any]) => {
        if (rest[key] && variant[rest[key]]) {
          result += ' ' + variant[rest[key]];
        }
      });
    }
    
    if (className) {
      result += ' ' + className;
    }
    
    return result;
  };
}

export type VariantProps<T> = T extends (props: infer P) => string ? P : never;

