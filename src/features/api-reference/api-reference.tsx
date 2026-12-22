"use client";

import { createOpenAPIPageBase } from "fumadocs-openapi/ui/base";
import type { ComponentProps } from "react";
import { codeHighlighter } from "../code-block/code-highlighter";
import { OperationContext } from "./operation-context";
import { OperationLayout } from "./operation-layout";
import type { OperationView } from "./operation-view";

const OpenApiPage = createOpenAPIPageBase({
  highlighter: codeHighlighter,
  playground: { enabled: false },
  generateTypeScriptDefinitions: false,
  content: {
    renderOperationLayout: ({ header, description, authSchemes, parameters, body, responses, apiPlayground }) => (
      <OperationLayout
        summary={
          <>
            {header}
            {description}
            {apiPlayground}
          </>
        }
      >
        {authSchemes}
        {parameters}
        {body}
        {responses}
      </OperationLayout>
    ),
  },
});

type ApiReferenceProps = OperationView & { readonly page: ComponentProps<typeof OpenApiPage> };

export const ApiReference = ({ page, ...view }: ApiReferenceProps) => (
  <OperationContext value={view}>
    <OpenApiPage {...page} showDescription />
  </OperationContext>
);
