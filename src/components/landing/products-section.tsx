import { Phone, MessageSquare, MessageCircle } from "lucide-react"

const products = [
  {
    icon: Phone,
    title: "ANY CALL",
  },
  {
    icon: MessageSquare,
    title: "ANY Chat",
  },
  {
    icon: MessageCircle,
    title: "ANY SMS",
  },
]

export function ProductsSection() {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product, index) => {
              const Icon = product.icon
              return (
                <div
                  key={index}
                  className="bg-card border border-border rounded-3xl p-12 hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col items-center justify-center text-center group cursor-pointer"
                >
                  <div className="mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-foreground/5 flex items-center justify-center group-hover:bg-foreground/10 transition-colors">
                      <Icon className="w-8 h-8 text-foreground" />
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-foreground">{product.title}</h3>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
