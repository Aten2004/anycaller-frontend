export function InfrastructureSection() {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Build your own AI agent in minutes via cookie, no hassle.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="bg-card border border-border rounded-3xl p-8 hover:shadow-lg transition-shadow">
              <h3 className="text-2xl font-semibold mb-2 text-foreground">inbound customer support</h3>
            </div>
            <div className="bg-card border border-border rounded-3xl p-8 hover:shadow-lg transition-shadow">
              <h3 className="text-2xl font-semibold mb-2 text-foreground">inbound</h3>
            </div>
          </div>

          <div className="text-center mb-12">
            <p className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              ANY's infrastructure is built for continuous AI conversation at scale, fast, and always available.
            </p>
          </div>
          
        </div>
      </div>
    </section>
  )
}
