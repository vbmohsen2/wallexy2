import {Head as InertiaHead} from '@inertiajs/inertia-vue3'
import {Comment, Fragment, Text} from 'vue'

const unaryTags = [
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'keygen', 'link', 'meta', 'param', 'source', 'track', 'wbr'
]

/**
 * Inertia's built-in Head component identifies text/comment/fragment nodes by
 * comparing `vnode.type.toString()` with strings like "Symbol(Text)". In a
 * production build Vue minifies those symbols to `Symbol()`, so the comparison
 * fails and inline <script type="application/ld+json"> contents are dropped
 * from the server-rendered head. This wrapper compares against the actual
 * symbols exported by Vue instead, which works in both dev and production.
 */
export default {
  name: 'InertiaHead',
  extends: InertiaHead,
  methods: {
    renderTagChildren(node) {
      if (typeof node.children === 'string') {
        return node.children
      }

      if (Array.isArray(node.children)) {
        return node.children.reduce((html, child) => html + this.renderTag(child), '')
      }

      if (node.children && typeof node.children.default === 'function') {
        return node.children.default().reduce((html, child) => html + this.renderTag(child), '')
      }

      return ''
    },
    renderTag(node) {
      if (node.type === Text) {
        return node.children
      }

      if (node.type === Comment) {
        return ''
      }

      if (node.type === Fragment) {
        return this.renderTagChildren(node)
      }

      let html = this.renderTagStart(node)
      if (node.children) {
        html += this.renderTagChildren(node)
      }
      if (!unaryTags.includes(node.type)) {
        html += '</' + node.type + '>'
      }
      return html
    },
    renderNodes(nodes) {
      return this.addTitleElement(
        nodes
          .flatMap(node => node.type === Fragment ? node.children : node)
          .map(node => this.renderTag(node))
          .filter(node => node)
      )
    }
  }
}
