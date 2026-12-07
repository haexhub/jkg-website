import React, { Fragment } from 'react'

import type { Page } from '@/payload-types'

import { ArchiveBlock } from '@/blocks/ArchiveBlock/Component'
import { CallToActionBlock } from '@/blocks/CallToAction/Component'
import { ContentBlock } from '@/blocks/Content/Component'
import { DownloadsBlock } from '@/blocks/Downloads/Component'
import { FeatureCardsBlock } from '@/blocks/FeatureCards/Component'
import { KeplerBlock } from '@/blocks/Kepler/Component'
import { FormBlock } from '@/blocks/Form/Component'
import { GalleryBlock } from '@/blocks/Gallery/Component'
import { MediaBlock } from '@/blocks/MediaBlock/Component'
import { NewsEventsBlock } from '@/blocks/NewsEvents/Component'
import { QuickLinksBlock } from '@/blocks/QuickLinks/Component'

type Block = Page['layout'][number]

/**
 * Ordnet jedem Block aus dem CMS seine Darstellung zu.
 * Abstände: Vollbreite-Sektionen bringen ihre eigenen Abstände mit, alle anderen bekommen `my-12`.
 */
const renderBlock = (block: Block) => {
  switch (block.blockType) {
    case 'archive':
      return <ArchiveBlock {...block} id={block.id ?? undefined} />
    case 'content':
      return (
        <div className="my-12">
          <ContentBlock {...block} />
        </div>
      )
    case 'cta':
      return <CallToActionBlock {...block} />
    case 'formBlock':
      return (
        <div className="my-12">
          {/* @ts-expect-error Formular-Typen des Plugins weichen leicht ab */}
          <FormBlock {...block} enableIntro />
        </div>
      )
    case 'mediaBlock':
      return (
        <div className="my-12">
          <MediaBlock {...block} />
        </div>
      )
    case 'gallery':
      return (
        <div className="container">
          <GalleryBlock {...block} />
        </div>
      )
    case 'downloads':
      return (
        <div className="container max-w-[52rem]!">
          <DownloadsBlock {...block} />
        </div>
      )
    case 'quickLinks':
      return <QuickLinksBlock {...block} />
    case 'newsEvents':
      return <NewsEventsBlock {...block} />
    case 'featureCards':
      return <FeatureCardsBlock {...block} />
    case 'kepler':
      return <KeplerBlock {...block} />
    default:
      return null
  }
}

export const RenderBlocks: React.FC<{
  blocks: Block[]
}> = ({ blocks }) => {
  if (!blocks?.length) return null
  return (
    <Fragment>
      {blocks.map((block, index) => (
        <Fragment key={block.id ?? index}>{renderBlock(block)}</Fragment>
      ))}
    </Fragment>
  )
}
