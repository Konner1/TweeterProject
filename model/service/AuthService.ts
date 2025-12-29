import { IAuthDAO } from "../dao/IAuthDAO";
import { IDaoFactory } from "../dao/IDaoFactory";

export class AuthService {
  private authDAO: IAuthDAO;

  constructor(daoFactory: IDaoFactory) {
    this.authDAO = daoFactory.getAuthDAO();
  }

  public async assertAuthorized(tokenString: string | null | undefined): Promise<string> {
    if (!tokenString) {
      throw new Error("Unauthorized: missing auth token");
    }

    const record = await this.authDAO.getAuthRecord(tokenString);

    if (!record) {
      throw new Error("Unauthorized: invalid auth token");
    }

    if (record.expiration_time < Date.now()) {
      await this.authDAO.deleteAuthToken(tokenString);
      throw new Error("Unauthorized: expired auth token");
    }

    return record.alias;
  }
}
