import { Buffer } from "buffer";
import { AuthToken, User, UserDto } from "tweeter-shared";
import { Service } from "./Service";
import { IAuthDAO } from "../dao/IAuthDAO";
import { IDaoFactory } from "../dao/IDaoFactory";
import { IUserDAO } from "../dao/IUserDAO";
import * as bcrypt from "bcryptjs";
import { IImageDAO } from "../dao/IImageDAO";
import { IFollowsDAO } from "../dao/IFollowsDAO";

export class UserService implements Service  {
  private userDAO: IUserDAO;
  private authDAO: IAuthDAO;
  private imageDAO: IImageDAO;
  private followsDAO: IFollowsDAO;

  constructor(daoFactory: IDaoFactory) {
    this.userDAO = daoFactory.getUserDAO();
    this.authDAO = daoFactory.getAuthDAO();
    this.imageDAO = daoFactory.getImageDAO();
    this.followsDAO = daoFactory.getFollowsDAO();
  }
    
  public async getUser (
    token: string,
    userAlias: string
  ): Promise<UserDto | null> {
    const record = await this.userDAO.getUser(userAlias);
    if (!record) {
     return null;
  }


  const userDto: UserDto = {
    alias: record.alias,
    firstName: record.first_name,
    lastName: record.last_name,
    imageUrl: record.image_url,
  };

  return userDto;


  };

  public async getIsFollowerStatus (
    token: string,
    followerAlias: string,
    followeeAlias: string
  ): Promise<boolean>{

    return this.followsDAO.isFollower(followerAlias, followeeAlias);
  };


  public async getFolloweeCount ( //MOVED to UserService
    token: string,
    userAlias: string
  ): Promise<number> {

    return this.followsDAO.getFolloweeCount(userAlias);
  };

  public async getFollowerCount ( //MOVED to UserService
    token: string,
    userAlias: string
  ): Promise<number> {
    return this.followsDAO.getFollowerCount(userAlias);
  };

  public async login ( //moved to userservice
    alias: string,
    password: string
  ): Promise<[UserDto, AuthToken]> {

    const record = await this.userDAO.getUser(alias);


    if (!record) {

      throw new Error("Invalid alias or password");
    }

    const matches = await bcrypt.compare(password, record.password_hash);

    if (!matches) {
      throw new Error("Invalid alias or password");
    }

    const authToken = await this.authDAO.createAuthToken(alias);

    const userDto: UserDto = {
      alias: record.alias,
      firstName: record.first_name,
      lastName: record.last_name,
      imageUrl: record.image_url,
    };

    return [userDto, authToken];

  };

  
  public async register ( //register moved here from UserService
    firstName: string,
    lastName: string,
    alias: string,
    password: string,
    imageStringBase64: string,
    imageFileExtension: string
  ): Promise<[UserDto, AuthToken]> {

     const passwordHash = await bcrypt.hash(password, 10);

     const imageUrl = await this.imageDAO.uploadProfileImage(
       alias,
       imageStringBase64,
       imageFileExtension
     );
 
     await this.userDAO.createUser({
       alias: alias,
       first_name: firstName,
       last_name: lastName,
       password_hash: passwordHash,
       image_url: imageUrl,
     });
 
     const authToken = await this.authDAO.createAuthToken(alias);
 
     const userDto: UserDto = {
       alias,
       firstName,
       lastName,
       imageUrl,
     };
 
     return [userDto, authToken];
  };

  public async logout(token: string): Promise<void> {

    if (!token){
      return;
    }

    await this.authDAO.deleteAuthToken(token);
    
  }

} //be aware of the awaits