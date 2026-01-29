import React, { useEffect, useState } from "react";
import { ethers } from "ethers";
import './App.css';
import abi from "./utils/WavePortal.json";
import gpplsDaily from "./gpplsDaily.json";

//let G_DAILY_NUM = 256;
const cleanWaves = function(allWaves) {
  let wavesCleaned = [];
  allWaves.map(wave => {
    wavesCleaned.push({
      address: wave.waver,
      timestamp: new Date(wave.timestamp * 1000),
      message: wave.message
    });
  });
  return wavesCleaned;
}

const App = () => {
  const contractAddress = "0xf9241A2Eba6Db631196dA72BD5010F43195bf994";
  const contractABI = abi.abi;
  const [currentAccount, setCurrentAccount] = useState("");
  // const [totalWaves, setTotalWaves] = useState(0);
  const [allWaves, setAllWaves] = useState([]);
  const [message, setMessage] = useState("");
  const [gDailyNum, setGDailyNum] = useState(278);
  const [gDailyText, setGDailyText] = useState(278);
  
  const checkIfWalletIsConnected = async () => {
    try {
    
      const { ethereum } = window;
  
      if (!ethereum) {
        console.log("Make sure you have metamask!");
      } else {
        console.log("We have the ethereum object", ethereum);
      }

      const accounts = await ethereum.request({ method: "eth_accounts" });

      if (accounts.length !== 0) {
        const account = accounts[0];
        console.log("Found an authorized account:", account);
        setCurrentAccount(account)
      } else {
        console.log("No authorized account found")
      }
    } catch (error) {
      console.log(error);
    }
  }

  const connectWallet = async () => {
    try {
      const { ethereum } = window;

      if (!ethereum) {
        alert("Get MetaMask!");
        return;
      }

      const accounts = await ethereum.request({ method: "eth_requestAccounts" });

      console.log("Connected", accounts[0]);
      setCurrentAccount(accounts[0]);
    } catch (error) {
      console.log(error)
    }
  }

  // const getTotalWaves = async () => {
  //   try {
  //     const { ethereum } = window;

  //     if (ethereum) {
  //       const provider = new ethers.providers.Web3Provider(ethereum);
  //       const signer = provider.getSigner();
  //       const wavePortalContract = new ethers.Contract(contractAddress, contractABI, signer);

  //       const count = await wavePortalContract.getTotalWaves();
  //       setTotalWaves(count.toNumber());
  //       console.log("Retrieved total wave count...", count.toNumber());
  //     }
  //   } catch (error) {
  //     console.log(error)
  //   }
  // }
  
  const getAllWaves = async () => {
    try {
      const { ethereum } = window;

      if (ethereum) {
        const provider = new ethers.providers.Web3Provider(ethereum);
        const signer = provider.getSigner();
        const wavePortalContract = new ethers.Contract(contractAddress, contractABI, signer);

        const allWaves = await wavePortalContract.getAllWaves();
        console.log('allWaves: ', allWaves);
        console.log(allWaves.lenth);

        const wavesCleaned = cleanWaves(allWaves);
        
        setAllWaves(wavesCleaned);
        console.log("Retrieved total wave count...", wavesCleaned.length);
      }
    } catch (error) {
      console.log(error)
    }
  }

  const wave = async () => {
    try {
      const { ethereum } = window;

      if (ethereum) {
        const provider = new ethers.providers.Web3Provider(ethereum);
        const signer = provider.getSigner();
        const wavePortalContract = new ethers.Contract(contractAddress, contractABI, signer);

        let allWaves = await wavePortalContract.getAllWaves();
        console.log("allwaves: ", allWaves);
        console.log("Retrieved total wave count...", allWaves.length);

        let waveMessage;
        if (message !== null && message.length > 0) {
          waveMessage = message;
        } else {
          waveMessage = `${currentAccount} waved`;
        }
        const waveTxn = await wavePortalContract.wave(waveMessage, { gasLimit: 300000 });
        console.log("Mining...", waveTxn.hash);

        await waveTxn.wait();
        console.log("Mined -- ", waveTxn.hash);

        allWaves = await wavePortalContract.getAllWaves();
        const cleanedWaves = cleanWaves(allWaves);
        setAllWaves(cleanedWaves);
        console.log("Retrieved total wave count...", allWaves.length);
      } else {
        console.log("Ethereum object doesn't exist!");
      }
    } catch (error) {
      console.log(error);
    }
  }

  const getVIPList = async () => {
    try {
      const { ethereum } = window;

      if (ethereum) {
        const provider = new ethers.providers.Web3Provider(ethereum);
        const signer = provider.getSigner();
        const wavePortalContract = new ethers.Contract(contractAddress, contractABI, signer);

        let vipList = await wavePortalContract.getVIPList();
        console.log('vip list: ', vipList);
          
      } else {
        console.log("Ethereum object doesn't exist!");
      }
    } catch (error) {
      console.log(error);
    }
  }

  const requestVIP = async () => {
    try {
      const { ethereum } = window;

      if (ethereum) {
        const provider = new ethers.providers.Web3Provider(ethereum);
        const signer = provider.getSigner();
        const wavePortalContract = new ethers.Contract(contractAddress, contractABI, signer);

        let vipList = await wavePortalContract.getVIPList();
        vipList = vipList.map((x) => x.toLowerCase());

        if (!vipList.includes(currentAccount)) {
  
          const requestTxn = await wavePortalContract.requestVIP();
          await requestTxn.wait();
  
          const requestList = await wavePortalContract.getRequestList();
          console.log('requestList: ', requestList);

        } else {
          console.log('address is already a VIP');
        }
          
      } else {
        console.log("Ethereum object doesn't exist!");
      }
    } catch (error) {
      console.log(error);
    }
  }

  const onChangeGDailyNum = async (e) => {
    setGDailyText(e.target.value);
    return;
  }

  const updateSongOfTheDay = async (e) => {
    console.log('updateSongOfTheDay');
    setGDailyNum(gDailyText);
    return;
  }

  const approveVIP = async () => {
    try {
      const { ethereum } = window;

      if (ethereum) {
        const provider = new ethers.providers.Web3Provider(ethereum);
        const signer = provider.getSigner();
        const wavePortalContract = new ethers.Contract(contractAddress, contractABI, signer);

        const requestList = await wavePortalContract.getRequestList();
        
        let vipList = await wavePortalContract.getVIPList();
        vipList = vipList.map((x) => x.toLowerCase());

        if (vipList.includes(currentAccount) && requestList.length) {
          const pleb = requestList[0];
  
          const requestTxn = await wavePortalContract.approveVIP(pleb);
          await requestTxn.wait();
  
          const requestList = await wavePortalContract.getRequestList();
          console.log('requestList: ', requestList);

        } else if (!vipList.includes(currentAccount)) {
          console.log("%s is not a VIP. Only VIPs can wave. Request to be a VIP and maybe we'll net you in the club.", currentAccount);
        } else if (!requestList.length) {
          console.log('nobody wants to be in your club');
        }
          
      } else {
        console.log("Ethereum object doesn't exist!");
      }
    } catch (error) {``
      console.log(error);
    }
    
  }

  const onMessageChange = async (e) => {
    const message = e.target.value;
    setMessage(message);
  }
       
  /* * This runs our function when the page loads */
  useEffect(() => {
    checkIfWalletIsConnected();
    getVIPList();
    getAllWaves();
  }, [])

  /**
 * Listen in for emitter events!
 */
useEffect(() => {
  let wavePortalContract;

  const onNewWave = (from, timestamp, message) => {
    console.log("NewWave", from, timestamp, message);
    setAllWaves(prevState => [
      ...prevState,
      {
        address: from,
        timestamp: new Date(timestamp * 1000),
        message: message,
      },
    ]);
  };

  if (window.ethereum) {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    const signer = provider.getSigner();

    wavePortalContract = new ethers.Contract(contractAddress, contractABI, signer);
    wavePortalContract.on("NewWave", onNewWave);
  }

  return () => {
    if (wavePortalContract) {
      wavePortalContract.off("NewWave", onNewWave);
    }
  };
}, []);

  const accountString = currentAccount.slice(0,11) + "...";
  const connectWalletText = currentAccount ? accountString : "Connect Wallet";
  console.log('allwaveslength: ', allWaves);

  const allWavesDivs = allWaves.map((wave, index) => 
    (
      <div key={index} className="wave">
        <div>Sender: {wave.address}</div>
        <div>Message: {wave.message}</div>
        <div>Timestamp: {wave.timestamp.toLocaleString()}</div>
      </div>
    )
  )
  console.log('allWavesDivs: ', allWavesDivs);
  console.log('gpplsDaily : ', gpplsDaily);
  console.log('gDailyNum: ', gDailyNum);
  console.log('gpplsDaily[gDailyNum]: ', gpplsDaily[gDailyNum]);

  let src = "https://w.soundcloud.com/player/?url=" + gpplsDaily[gDailyNum] + "&color=%23ff5500&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true"

  return (
    <div className="mainContainer">

      <div className="dataContainer">
        <div className="header">
        🌊 g.ppls daily song of the day 🌊
        </div>

        <div className="bio">
        yo! i'm geo and i made & released 365 songs in 365 days. that's pretty cool right? connect your ETH wallet and request to join the cLuB so we can comment on the song of the day!
        </div>

        <iframe className="gpplsDaily" scrolling="no" frameBorder="no" allow="autoplay" src={src}></iframe>

        <div className="textBoxContainer">
          <input id="messageInput" name="message" className="textBox" onChange={(e) => onMessageChange(e)}></input>
          <button className="waveButton" onClick={wave}>
            Wave
          </button>
        </div>
<div className="textBoxContainer">
          <input id="gDailyNumInput" name="gDailyNum" className="textBox" onChange={(e) => onChangeGDailyNum(e)}></input>
          <button className="waveButton" onClick={updateSongOfTheDay}>
            Change song of the day
          </button>
        </div>
        <button className="vipButton" onClick={requestVIP}>
          Request VIP
        </button>
        <button className="vipButton" onClick={approveVIP}>
          Approve VIP
        </button>
          <button className="connectWalletButton" onClick={connectWallet}>
            {connectWalletText}
          </button>
        <div className="totalWaves">
          Total Comments from VIPs:{allWaves.length}
        </div>
        <h3>Comments</h3>
        <div>
          {allWavesDivs}
        </div>
      </div>
    </div>
  );
}

export default App

