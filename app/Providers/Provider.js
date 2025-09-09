// app/Providers/Provider.js
export class Provider {
  /**
   * Register any application services.
   * @param {express.Application} app
   * @param {Container} container
   */
  async register(app, container) {
    // To be implemented by concrete providers
  }

  /**
   * Bootstrap any application services.
   * @param {express.Application} app
   * @param {Container} container
   */
  async boot(app, container) {
    // To be implemented by concrete providers
  }
}

export default Provider;