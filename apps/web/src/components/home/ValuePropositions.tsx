export default function ValuePropositions() {
  const propositions = [
    {
      title: 'Trusted Carers',
      description: 'Vetted, experienced professionals dedicated to compassionate care',
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      )
    },
    {
      title: 'Flexible Packages',
      description: 'Choose from monthly, quarterly, or annual packages tailored to your needs',
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      title: 'Emergency Support',
      description: '24/7 emergency assistance ready when you need it most',
      icon: (
        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 2.582-3L18 17c-.07-1.383-.617-2.692-1.562-3.618C15.846 12.456 14.835 12 13.8 12H10.2c-1.035 0-2.046.456-2.638 1.382C6.617 14.308 6.07 15.617 6 17l-.04 4c.08 1.333 1.042 3 2.582 3z" />
        </svg>
      )
    }
  ]

  return (
    <section className="section-padding bg-white" aria-label="Value propositions">
      <div className="container mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-12">
          Why Choose Golden Ages?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {propositions.map((prop, index) => (
            <div 
              key={index} 
              className="card text-center"
              role="article"
            >
              <div className="text-primary-600 mx-auto mb-4" aria-hidden="true">
                {prop.icon}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {prop.title}
              </h3>
              <p className="text-gray-600 text-lg leading-relaxed">
                {prop.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

