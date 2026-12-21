export interface TemplateSyntax {
  readonly literal: (text: string) => string;
  readonly variable: (name: string) => string;
}
