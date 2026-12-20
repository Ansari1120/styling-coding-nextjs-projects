/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `\src\app\studio\[[...index]]\page.tsx` route
 */

import {visionTool} from '@sanity/vision'
import {defineConfig} from 'sanity'
import {deskTool} from 'sanity/desk'

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import {apiVersion, dataset, projectId} from './sanity/env'
import {schema} from './sanity/schema'
import {structure} from './sanity/structure'
import {salesTool} from './sanity/tools/salesTool'
import {GenerateDescriptionAction} from './sanity/actions/generateDescription'
import {MarkAsShippedAction, RefundMarkAction} from './sanity/actions/orderActions'

export default defineConfig({
  basePath: '/studio',
  projectId,
  dataset,
  // Add and edit the content schema in the './sanity/schema' folder
  schema,
  plugins: [
    deskTool({structure}),
    salesTool(),
    // Vision is a tool that lets you query your content with GROQ in the studio
    // https://www.sanity.io/docs/the-vision-plugin
    visionTool({defaultApiVersion: apiVersion}),
  ],
  document: {
    actions: (prev, context) =>
      context.schemaType === 'order'
        ? [MarkAsShippedAction, RefundMarkAction, ...prev]
        : context.schemaType === 'product'
        ? [...prev, GenerateDescriptionAction]
        : prev,
  },
})
